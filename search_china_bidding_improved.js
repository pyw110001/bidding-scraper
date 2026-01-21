const { chromium } = require('playwright');
const path = require('path');

/**
 * 解析详情文本，提取结构化信息
 * @param {string} detailText - 详情文本
 * @returns {object} 结构化的详情信息
 */
function parseDetailInfo(detailText) {
    const info = {
        purchaser: null,          // 采购人
        supplier: null,           // 中标供应商
        amount: null,             // 合同金额
        contractDate: null,       // 合同签署时间
        rawText: detailText       // 原始文本备份
    };

    // 提取采购人名称
    const purchaserMatch = detailText.match(/采购人名称(.+?)中标/);
    if (purchaserMatch) {
        info.purchaser = purchaserMatch[1].trim();
    }

    // 提取中标供应商名称
    const supplierMatch = detailText.match(/中标（成交）供应商名称(.+?)合同金额/);
    if (supplierMatch) {
        info.supplier = supplierMatch[1].trim();
    }

    // 提取合同金额
    const amountMatch = detailText.match(/合同金额(.+?)元/);
    if (amountMatch) {
        info.amount = amountMatch[1].trim() + '元';
    }

    // 提取合同签署时间
    const dateMatch = detailText.match(/合同签署时间(.+?)点击查看/);
    if (dateMatch) {
        info.contractDate = dateMatch[1].trim();
    }

    // 尝试其他格式（如招标项目格式）
    if (!info.purchaser) {
        const projectMatch = detailText.match(/项目名称:(.+?)招标/);
        if (projectMatch) info.purchaser = projectMatch[1].trim();
    }

    if (!info.supplier) {
        const bidderMatch = detailText.match(/中标候选人(.+?)招标/);
        if (bidderMatch) info.supplier = bidderMatch[1].trim();
    }

    return info;
}

/**
 * 执行搜索并提取结构化数据
 * @param {string} keywords - 搜索关键词
 * @returns {object} 搜索结果
 */
async function performSearch(keywords) {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    let results = {
        success: false,
        keywords: keywords,
        items: [],
        screenshotPath: '',
        error: null,
        totalCount: 0
    };

    try {
        console.log(`正在进行搜索: ${keywords}`);

        const searchUrl = `https://www.chinabidding.cn/public/yjsc/html/treetop_search.html?keywords=${encodeURIComponent(keywords)}`;
        await page.goto(searchUrl, {
            waitUntil: 'domcontentloaded',
            timeout: 60000
        });

        console.log('等待搜索结果加载...');
        await page.waitForTimeout(5000);

        // 滚动页面以触发动态加载
        await page.evaluate(async () => {
            const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
            for (let i = 0; i < 5; i++) {
                window.scrollBy(0, 1000);
                await delay(500);
            }
            window.scrollTo(0, 0);
        });

        await page.waitForTimeout(2000);

        console.log('开始提取结构化数据...');

        // 提取结构化数据
        results.items = await page.evaluate(() => {
            const items = [];
            const listElements = document.querySelectorAll('.yj_nei');

            listElements.forEach(el => {
                try {
                    // 提取公告类型
                    const typeSpan = el.querySelector('.td_ZBGS');
                    const type = typeSpan ? typeSpan.innerText.trim() : '';

                    // 提取标题和链接
                    const titleLink = el.querySelector('.td_1 a');
                    const title = titleLink ? (titleLink.getAttribute('title') || titleLink.innerText.trim()) : '';
                    const link = titleLink ? titleLink.getAttribute('href') : '';
                    const fullLink = link ? (link.startsWith('http') ? link : 'https://www.chinabidding.cn' + link) : '';

                    // 提取地区
                    const regionEl = el.querySelector('.td_2 a');
                    const region = regionEl ? regionEl.innerText.trim() : '';

                    // 提取发布时间
                    const dateEl = el.querySelector('.dq_rq');
                    const publishDate = dateEl ? dateEl.innerText.trim() : '';

                    // 提取详情信息
                    const detailEl = el.querySelector('.dq_lie a');
                    const detailText = detailEl ? detailEl.innerText.trim() : '';

                    if (title && title.length > 5) {
                        items.push({
                            type,
                            title,
                            link: fullLink,
                            region,
                            publishDate,
                            detailText,
                            // 详细解析信息（在主进程中进一步处理）
                        });
                    }
                } catch (err) {
                    console.error('提取单项数据出错:', err);
                }
            });

            return items;
        });

        // 在主进程中进一步解析详情信息
        results.items = results.items.map(item => {
            const detailInfo = parseDetailInfo(item.detailText);
            return {
                ...item,
                detailInfo,
                // 移除原始详情文本，保持数据简洁
                detailText: undefined
            };
        });

        results.totalCount = results.items.length;
        results.success = true;

        console.log(`成功提取 ${results.totalCount} 条结构化数据`);

        // 截图保存
        const screenshotName = `search_${Date.now()}.png`;
        const screenshotPath = path.join(__dirname, 'public', 'screenshots', screenshotName);
        await page.screenshot({ path: screenshotPath, fullPage: true });
        results.screenshotPath = `/screenshots/${screenshotName}`;

    } catch (error) {
        console.error('搜索过程中出现错误:', error);
        results.error = error.message;
    } finally {
        await browser.close();
    }

    return results;
}

module.exports = { performSearch };
