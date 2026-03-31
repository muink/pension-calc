/**
 * 计算每月基本养老金总额
 * @param {Object} params
 */
function calculateMonthlyPension({
	retireSalaryAvg,   // 退休时参保地上年度在岗职工月平均工资 (社平工资)
	avgContributionGear,// 本人历年平均缴费基数档位 (如 0.6 或 1.0)
	totalPayoutYears,   // 本人累计缴费年限 (含视同缴费)
	accountTotal,      // 退休年个人账户储存额 (含本息)
	disbursementMths   // 退休年对应的计发月数
}) {
	// 1. 基础养老金 = P * (1 + i) / 2 * n * 1%
	const basicPension = retireSalaryAvg * (1 + avgContributionGear) / 2 * totalPayoutYears * 0.01;

	// 2. 个人账户养老金 = T / m
	const individualPension = accountTotal / disbursementMths;

	return {
		total: Number((basicPension + individualPension).toFixed(2)),
		basicPension: Number(basicPension.toFixed(2)),
		individualPension: Number(individualPension.toFixed(2))
	};
}

module.exports = {
	calculateMonthlyPension
};
