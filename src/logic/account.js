const { payoutStandard } = require('../policies/pension_system');

/**
 * 个人账户每年计息公式
 * @param {number} T 至上年末账户累计储存额（含本息）
 * @param {number} V 本年记账利率 (如 0.035)
 * @param {number} P 月记账金额 (存入个人账户额)
 * @param {number} M 本年记账总月数 (0-12)
 * @param {boolean} toFixed 是否省略小数
 * @returns {number} 至本年末账户累计储存额
 */
function calculateAnnualInterest(T, V, P, M, toFixed = false) {
	const p = P * M;
	// 月积数计算: a = M*(25-M)/2 * P
	const a = M * (25 - M) / 2 * P;
	const i = a * V / 12;
	const total = T * (1 + V) + p + i;
	return toFixed ? Number(total.toFixed(2)) : total;
}

/**
 * 退休年个人账户储存额预估
 * @param {Object} params 预测参数
 * @param {boolean} toFixed 是否省略小数
 */
function predictAccountTotal({
	currentBalance,                 // 至上年末账户累计储存额 (T)
	currentSalaryAvg,               // 当前社平工资 (W)
	salaryGrowthRate,               // 社平工资增长率 (WR)
	interestRate,                   // 初始记账利率 (V)
	interestGrowthRate,             // 记账利率变动率 (VR)
	investmentReturneRate,          // 个人投资回报率 (Q)
	investmentReturneRateGrowthRate,// 个人投资回报率变动率 (QR)
	retireAge,                      // 预期退休年龄 (Y)
	YOB,                            // 出生年份 (B)
	currentYear,                    // 当前计算起始年份
	futureContributionMonths, // 未来缴费总期数 (C)
	contributionGear,             // 缴费档位 (G)
	contributionType = 'employee' // 参保类型
}, toFixed = false) {
	// 初始化
	let costC = 0;
	let balanceC = 0;
	let balance = currentBalance;
	let salaryAvg = currentSalaryAvg;
	let vrate = interestRate;
	let qrate = investmentReturneRate;
	let remainingC = futureContributionMonths;

	// 退休年
	const retireYear = YOB + retireAge;

	// 个人缴费比例
	const persRate = payoutStandard[contributionType].personalRate;
	// 入个人账户比例
	const indRate = payoutStandard[contributionType].individualRate;

	for (let year = currentYear; year < retireYear; year++) {
		const mthsCost = remainingC ? salaryAvg * contributionGear * persRate : 0;
		const monthlyP = remainingC ? salaryAvg * contributionGear * indRate : 0;
		const monthlyM = remainingC > 12 ? 12 : remainingC;

		costC =    calculateAnnualInterest(costC,    qrate, mthsCost, monthlyM);
		balanceC = calculateAnnualInterest(balanceC, vrate, monthlyP, monthlyM);
		balance =  calculateAnnualInterest(balance,  vrate,        0, monthlyM);

		// 年度递增
		salaryAvg *= (1 + salaryGrowthRate);
		vrate *= (1 + interestGrowthRate);
		qrate *= (1 + investmentReturneRateGrowthRate);
		remainingC = Math.max(0, remainingC - 12);
	}

	return {
		costC: toFixed ? Number(costC.toFixed(2)) : costC,          // 新入成本本息
		balanceC: toFixed ? Number(balanceC.toFixed(2)) : balanceC, // 新入个人账户本息
		balance: toFixed ? Number(balance.toFixed(2)) : balance,    // 已存个人账户本息
		total: toFixed ? Number((balanceC + balance).toFixed(2)) : balanceC + balance
	};
}

module.exports = {
	calculateAnnualInterest,
	predictAccountTotal
};
