/**
 * 企业职工基本养老保险制度
 * 数据来源：
 * [国发〔1997〕26号](https://zh.wikisource.org/wiki/%E5%9B%BD%E5%8A%A1%E9%99%A2%E5%85%B3%E4%BA%8E%E5%BB%BA%E7%AB%8B%E7%BB%9F%E4%B8%80%E7%9A%84%E4%BC%81%E4%B8%9A%E8%81%8C%E5%B7%A5%E5%9F%BA%E6%9C%AC%E5%85%BB%E8%80%81%E4%BF%9D%E9%99%A9%E5%88%B6%E5%BA%A6%E7%9A%84%E5%86%B3%E5%AE%9A)
 * [国发〔2005〕38号](https://fgk.chinatax.gov.cn/zcfgk/c102440/c5193739/content.html)
 * [国办发〔2019〕13号](https://www.gjxfj.gov.cn/gjxfj/fgwj/gwywj/webinfo/2019/04/1590610493086996.htm)
 */

/* 缴费标准 */
const payoutStandard = {
	employee: {
		label: "企业职工",
		corpRate: 0.16,
		personalRate: 0.08,
		poolRate: 0.16,
		individualRate: 0.08
	},
	selfEmployed: {
		label: "灵活就业人员",
		corpRate: 0,
		personalRate: 0.20,
		poolRate: 0.12,
		individualRate: 0.08
	}
};

/* 缴费基数档位 */
class cardinalityGear {
	static get MIN() { return 0.6; } // 缴费基数下限 60%
	static get MAX() { return 3;   } // 缴费基数上限 300%
	static get PRESET() {
		return [0.6, 0.7, 0.8, 0.9, 1, 2, 3]; // 预设常用比例
	}
}

/* 个人账户养老金计划发放月数表 */
const disbursementMthsOfRetireAge = {
	// 退休年龄: 计发月数
	40: 233, 41: 230, 42: 226, 43: 223, 44: 220,
	45: 216, 46: 212, 47: 208, 48: 204, 49: 199,
	50: 195, 51: 190, 52: 185, 53: 180, 54: 175,
	55: 170, 56: 164, 57: 158, 58: 152, 59: 145,
	60: 139, 61: 132, 62: 125, 63: 117, 64: 109,
	65: 101, 66:  93, 67:  84, 68:  75, 69:  65,
	70:  56,
};

module.exports = {
	payoutStandard,
	cardinalityGear,
	disbursementMthsOfRetireAge
};
