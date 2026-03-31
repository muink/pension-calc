const { RetirementInfo } = require('../policies/delayed_retirement');

/**
 * 计算退休信息
 * @param {number} YOB 出生年
 * @param {number} MOB 出生月
 * @param {string} personnelType 人员类型 (male, female55, female50)
 */
function calculateRetirement(YOB, MOB, personnelType) {
	try {
		return RetirementInfo.wrap(YOB, MOB, personnelType);
	} catch (e) {
		console.error("Retirement calculation failed:", e.message);
		return null;
	}
}

module.exports = {
	calculateRetirement
};
