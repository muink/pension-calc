import { avgWageOverYears } from '../policies/avg_social_wage.js';
import { payoutStandard } from '../policies/pension_system.js';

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
 * 历年个人缴费总额计算公式
 * @param {number} T 至上年末账户累计储存额
 * @param {number} F 至上年末已累计缴费年数
 * @param {number} E 往期缴费档位
 * @param {number} persRate 个人缴费比例
 * @param {number} currentYear 当前计算起始年份
 * @param {number} interestRate 初始记账利率
 * @returns {number} 历年个人缴费总额
 */
function previousPayoutTotal(T, F, E, persRate, currentYear, interestRate) {
	const defPayout = T / ((1 + interestRate) ** F) / F;

	let total = 0;
	for (let year = currentYear - F -1; year < currentYear; year++) {
		total += avgWageOverYears[year] ? (avgWageOverYears[year] * E * persRate * 12) : defPayout;
	}
	return total;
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
	retireAge,                      // 预期退休年龄 (Y)
	YOB,                            // 出生年份 (B)
	currentYear,                    // 当前计算起始年份
	futureContributionMonths, // 未来缴费总期数 (C)
	futureContributionGear,       // 未来缴费档位 (G)
	payoutYears,                  // 往期缴费年数 (F)
	avgContributionGear,          // 往期缴费档位 (E)
	contributionType = 'employee' // 参保类型 (D)
}, toFixed = false) {
	// 初始化
	let balance = currentBalance;
	let salaryAvg = currentSalaryAvg;
	let rate = interestRate;
	let remainingC = futureContributionMonths;

	// 退休年
	const retireYear = YOB + retireAge;

	// 个人缴费比例
	const persRate = payoutStandard[contributionType].personalRate;
	// 入个人账户比例
	const indRate = payoutStandard[contributionType].individualRate;

	let cost = previousPayoutTotal(currentBalance, payoutYears, avgContributionGear, persRate, currentYear, interestRate);

	for (let year = currentYear; year < retireYear; year++) {
		const mthsCost = remainingC ? salaryAvg * futureContributionGear * persRate : 0;
		const monthlyP = remainingC ? salaryAvg * futureContributionGear * indRate : 0;
		const monthlyM = remainingC > 12 ? 12 : remainingC;

		cost =    calculateAnnualInterest(cost,       0, mthsCost, monthlyM);
		balance = calculateAnnualInterest(balance, rate, monthlyP, monthlyM);

		// 年度递增
		salaryAvg *= (1 + salaryGrowthRate);
		rate *= (1 + interestGrowthRate);
		remainingC = Math.max(0, remainingC - 12);
	}

	return {
		cost: toFixed ? Number(cost.toFixed(2)) : cost,       // 成本(不含利息)
		total: toFixed ? Number(balance.toFixed(2)) : balance // 个人账户本息
	};
}

export {
	calculateAnnualInterest,
	predictAccountTotal
};
