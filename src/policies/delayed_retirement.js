/**
 * 2025 年起渐进式延迟退休规则
 * 数据来源：[关于实施渐进式延迟法定退休年龄的决定](https://www.mohrss.gov.cn/xxgk2020/fdzdgknr/zcfg/fl/202411/t20241125_530761.html)
 */

/**
 * 退休年龄信息
 * @param {number} YOB 出生年份
 * @param {number} MOB 出生月份
 * @param {string} personnelType 人员类型
 * @returns {RetirementInfo} RetirementInfo 对象
 */
class RetirementInfo {
	static wrap(YOB, MOB, personnelType) {
		const retireAge = [delayedAge[personnelType].delayedMths(YOB, MOB)].map(m => [delayedAge[personnelType].ORA + Math.floor(m / 12), m % 12]).flat();
		const retireYM = [[YOB + retireAge[0], MOB + retireAge[1]]].map(([y, m]) => [y + Math.floor(m / 12), m % 12]).flat();

		return {
			retireAge: retireAge, // 法定退休年龄
			retireYM: retireYM, // 法定退休年月
			payoutYear: minYearOfPayout(retireYM[0]) // 缴费年限要求
		}
	}
}

/* 延迟法定退休年龄对照表 */
const delayedAge = {
	male: {
		label: "男职工",
		ORA: 60, // 原法定退休年龄
		/* 延迟法定退休年龄每4个月延迟1个月 */
		delayedMths: (YOB, MOB) => Math.min(Math.max(0, Math.ceil(((YOB - 1965)*12 + MOB)/4)), 36)
	},
	female55: {
		label: "原法定退休年龄55周岁的女职工",
		ORA: 55, // 原法定退休年龄
		/* 延迟法定退休年龄每4个月延迟1个月 */
		delayedMths: (YOB, MOB) => Math.min(Math.max(0, Math.ceil(((YOB - 1970)*12 + MOB)/4)), 36)
	},
	female50: {
		label: "原法定退休年龄50周岁的女职工",
		ORA: 50, // 原法定退休年龄
		/* 延迟法定退休年龄每2个月延迟1个月 */
		delayedMths: (YOB, MOB) => Math.min(Math.max(0, Math.ceil(((YOB - 1975)*12 + MOB)/2)), 60)
	}
};

/* 退休年最低缴费年数 */
const minYearOfPayout = (retireYear) => Math.min(Math.max(15, (retireYear - 2029) / 2 + 15), 20);

//TODO 职工达到最低缴费年限，可以弹性提前退休，提前时间最长不超过三年，且退休年龄不得低于女职工五十周岁、五十五周岁及男职工六十周岁的原法定退休年龄。
//TODO 职工达到法定退休年龄，可以弹性延迟退休，延迟时间最长不超过三年。国家另有规定的，从其规定。实施中不得违背职工意愿，违法强制或者变相强制职工选择退休年龄。
