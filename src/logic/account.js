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

