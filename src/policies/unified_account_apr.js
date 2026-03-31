/**
 * 个人账户记账利率表
 * 数据来源：
 * [人社部发〔2017〕31号](https://www.mohrss.gov.cn/xxgk2020/fdzdgknr/zcfg/gfxwj/shbx/201704/t20170424_269935.html)
 * 2013-2022 https://m12333.cn/qa/mpamf.html
 * 2023-2025 https://www.jrkjaq.com/all/40203.shtml
 */

/* 个人账户记账利率表 */
const bookInterestRates = {
	2013: 3.25, 2014: 3.26,
	2015: 3.26, 2016: 8.31, 2017: 7.12, 2018: 8.29, 2019: 7.61,
	2020: 6.04, 2021: 6.69, 2022: 6.12, 2023: 3.97, 2024: 2.62,
	2025: 1.50,
};

/**
 * 当年记账利率
 * @param {number} year 年份
 * @returns {number} 当年记账利率
 */
function arpOfYear(year) {
	// 如果年份不存在，返回最新年份的利率（作为估算）
	return bookInterestRates[year] ?? Object.entries(bookInterestRates).sort((a, b) => a[0] - b[0]).pop()[1];
}

module.exports = {
	bookInterestRates,
	arpOfYear
};
