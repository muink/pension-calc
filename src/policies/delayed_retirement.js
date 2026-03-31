/**
 * 2025 年起渐进式延迟退休规则
 * 数据来源：[关于实施渐进式延迟法定退休年龄的决定](https://www.mohrss.gov.cn/xxgk2020/fdzdgknr/zcfg/fl/202411/t20241125_530761.html)
 */

/**
 * 退休年龄信息
 */
class RetirementInfo {
	/**
	 * 计算退休信息
	 * @param {number} YOB 出生年份
	 * @param {number} MOB 出生月份
	 * @param {string} personnelType 人员类型 (male, female55, female50)
	 * @returns {Object} 退休信息对象
	 */
	static wrap(YOB, MOB, personnelType) {
		const policy = delayedAge[personnelType];
		if (!policy) throw new Error("无效的人员类型");

		const theAge = (ORA, dMths) => [ORA + Math.floor(dMths / 12), dMths % 12];
		const theYM = (YOB, MOB, theAge) => [[YOB + theAge[0], MOB + theAge[1]]].map(([y, m]) => [y + Math.floor(m / 12), m % 12]).flat();

		const dMths = policy.delayedMths(YOB, MOB);
		const earlyMths = dMths - Math.min(36, dMths); // 弹性提前退休：最长3年，且不得低于原法定退休年龄
		const lateMths = dMths + 36;                   // 弹性延迟退休：最长3年

		const retireAge = theAge(policy.ORA, dMths);
		const retireYM = theYM(YOB, MOB, retireAge);
		const earlyAge = theAge(policy.ORA, earlyMths);
		const earlyYM = theYM(YOB, MOB, earlyAge);
		const lateAge = theAge(policy.ORA, lateMths);
		const lateYM = theYM(YOB, MOB, lateAge);

		return {
			retireAge: retireAge, // 法定退休年龄 [岁, 月]
			retireYM: retireYM,   // 法定退休年月 [年, 月]
			payoutYear: minYearOfPayout(retireYM[0]), // 缴费年限要求

			earlyAge: earlyAge, // 弹性提前退休年龄 [岁, 月]
			earlyYM: earlyYM,   // 弹性提前退休年月 [年, 月]
			earlyPayoutYear: minYearOfPayout(earlyYM[0]), // 缴费年限要求

			lateAge: lateAge, // 弹性延迟退休年龄 [岁, 月]
			lateYM: lateYM,   // 弹性延迟退休年月 [年, 月]
			latePayoutYear: minYearOfPayout(retireYM[0]), // 缴费年限要求
		}
	}
}

/* 延迟法定退休年龄对照表 */
const delayedAge = {
	male: {
		label: "男职工",
		ORA: 60, // 原法定退休年龄
		/* 延迟法定退休年龄每4个月延迟1个月 */
		delayedMths: (YOB, MOB) => Math.min(Math.max(0, Math.ceil(((YOB - 1965) * 12 + MOB) / 4)), 36)
	},
	female55: {
		label: "原法定退休年龄55周岁的女职工",
		ORA: 55, // 原法定退休年龄
		/* 延迟法定退休年龄每4个月延迟1个月 */
		delayedMths: (YOB, MOB) => Math.min(Math.max(0, Math.ceil(((YOB - 1970) * 12 + MOB) / 4)), 36)
	},
	female50: {
		label: "原法定退休年龄50周岁的女职工",
		ORA: 50, // 原法定退休年龄
		/* 延迟法定退休年龄每2个月延迟1个月 */
		delayedMths: (YOB, MOB) => Math.min(Math.max(0, Math.ceil(((YOB - 1975) * 12 + MOB) / 2)), 60)
	}
};

/**
 * 计算最低缴费年数
 * @param {number} retireYear 退休年份
 */
const minYearOfPayout = (retireYear) => Math.min(Math.max(15, (retireYear - 2029) / 2 + 15), 20);

module.exports = {
	RetirementInfo,
	delayedAge,
	minYearOfPayout
};
