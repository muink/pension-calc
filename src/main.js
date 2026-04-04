import { calculateRetirement } from './logic/retirement.js';
import { predictAccountTotal } from './logic/account.js';
import { calculateMonthlyPension } from './logic/pension.js';
import { delayedAge } from './policies/delayed_retirement.js';
import { payoutStandard, disbursementMthsOfRetireAge, cardinalityGear } from './policies/pension_system.js';

function init() {
	// 填充人员类型
	const personnelSelect = document.getElementById('personnel-type');
	Object.entries(delayedAge).forEach(([key, val]) => {
		const opt = document.createElement('option');
		opt.value = key;
		opt.textContent = val.label;
		personnelSelect.appendChild(opt);
	});

	// 填充参保类型
	const pensionTypeSelect = document.getElementById('pension-type');
	Object.entries(payoutStandard).forEach(([key, val]) => {
		const opt = document.createElement('option');
		opt.value = key;
		opt.textContent = val.label;
		pensionTypeSelect.appendChild(opt);
	});

	// 填充档位预设并设置限制
	const gearPresets = document.querySelectorAll('.gear-presets');
	gearPresets.forEach(select => {
		cardinalityGear.PRESET.forEach(gear => {
			const opt = document.createElement('option');
			const percent = (gear * 100).toFixed(0);
			opt.value = percent;
			opt.textContent = `${percent}%`;
			select.appendChild(opt);
		});

		const targetId = select.getAttribute('data-target');
		const targetInput = document.getElementById(targetId);

		// 下拉框改变时同步到输入框
		select.addEventListener('change', () => {
			if (select.value) {
				targetInput.value = select.value;
				updatePension();
			}
		});

		// 设置输入框范围限制 (60% - 300%)
		targetInput.min = cardinalityGear.MIN * 100;
		targetInput.max = cardinalityGear.MAX * 100;
	});

	// 绑定事件
	document.getElementById('birth-date').addEventListener('input', updateRetirement);
	document.getElementById('personnel-type').addEventListener('change', updateRetirement);

	const pensionInputs = [
		'pension-type', 'current-balance', 'payout-years', 'avg-gear',
		'salary-avg', 'retire-target-age', 'birth-year', 'future-gear',
		'future-months', 'salary-growth', 'book-interest-rate',
		'investment-rate', 'book-interest-growth'
	];
	pensionInputs.forEach(id => {
		document.getElementById(id).addEventListener('input', updatePension);
	});
	// 绑定性别单选框事件
	document.querySelectorAll('input[name="gender"]').forEach(radio => {
		radio.addEventListener('change', updatePension);
	});

	updateRetirement();
	updatePension();
}

function updateRetirement() {
	const dateStr = document.getElementById('birth-date').value;
	if (!dateStr) return;
	const [year, month] = dateStr.split('-').map(Number);
	const type = document.getElementById('personnel-type').value;

	const result = calculateRetirement(year, month, type);
	if (!result) return;

	document.getElementById('retire-age').textContent = `${result.retireAge[0]}岁${result.retireAge[1]}个月`;
	document.getElementById('retire-date').textContent = `${result.retireYM[0]}年${result.retireYM[1]}月`;
	document.getElementById('payout-year').textContent = `${result.payoutYear}年`;

	document.getElementById('early-age').textContent = `${result.earlyAge[0]}岁${result.earlyAge[1]}个月`;
	document.getElementById('early-date').textContent = `${result.earlyYM[0]}年${result.earlyYM[1]}月`;
	document.getElementById('early-payout-year').textContent = `${result.earlyPayoutYear}年`;

	document.getElementById('late-age').textContent = `${result.lateAge[0]}岁${result.lateAge[1]}个月`;
	document.getElementById('late-date').textContent = `${result.lateYM[0]}年${result.lateYM[1]}月`;
	document.getElementById('late-payout-year').textContent = `${result.latePayoutYear}年`;
}

let lastPersonnelType = null;
let lastBirthYear = null;
let lastTargetRetireAge = null;

function updatePension() {
	const type = document.getElementById('pension-type').value;
	const currentBalance = Number(document.getElementById('current-balance').value);
	const payoutYears = Number(document.getElementById('payout-years').value);

	// 输入值为百分比，逻辑中需除以 100 转回倍数
	const avgGear = Number(document.getElementById('avg-gear').value) / 100;
	const futureGear = Number(document.getElementById('future-gear').value) / 100;

	const salaryAvg = Number(document.getElementById('salary-avg').value);
	const retireAgeInput = document.getElementById('retire-target-age');
	let targetRetireAge = Number(retireAgeInput.value);

	const birthYear = Number(document.getElementById('birth-year').value);
	const futureMonthsInput = document.getElementById('future-months');
	let futureMonths = Number(futureMonthsInput.value);

	const salaryGrowth = Number(document.getElementById('salary-growth').value) / 100;
	const investmentRate = Number(document.getElementById('investment-rate').value) / 100;
	const bookInterestRate = Number(document.getElementById('book-interest-rate').value) / 100;
	const bookInterestGrowth = Number(document.getElementById('book-interest-growth').value) / 100;

	const currentYear = new Date().getFullYear();

	// 从 性别Tab 获取人员类型
	const personnelType = document.querySelector('input[name="gender"]:checked').value;

	// 设定退休年龄限制 (基于政策)
	// 计算退休政策信息 (假定出生月份为1月)
	const policyInfo = calculateRetirement(birthYear, 1, personnelType);
	if (policyInfo) {
		const minAge = policyInfo.earlyAge[0];
		const maxAge = policyInfo.lateAge[0];

		retireAgeInput.min = minAge;
		retireAgeInput.max = maxAge;

		// 如果人员类型改变（如切换性别）或出生年份改变，自动重置为法定退休年龄
		if ((lastPersonnelType && lastPersonnelType !== personnelType) ||
			(lastBirthYear && lastBirthYear !== birthYear)) {
			targetRetireAge = policyInfo.retireAge[0];
			retireAgeInput.value = targetRetireAge;
		}
		lastPersonnelType = personnelType;
		lastBirthYear = birthYear;

		// 获取退休年龄限制 (基于政策)
		if (targetRetireAge < minAge) {
			targetRetireAge = minAge;
			retireAgeInput.value = targetRetireAge;
		} else if (targetRetireAge > maxAge) {
			targetRetireAge = maxAge;
			retireAgeInput.value = targetRetireAge;
		}
	}

	// 更新未来缴费期数限制
	const retireYear = birthYear + targetRetireAge;
	let minMonths = 0;
	if (policyInfo)
		minMonths = Math.max(0, (policyInfo.earlyPayoutYear - payoutYears) * 12);
	const maxMonths = Math.max(minMonths, (retireYear - currentYear) * 12);

	// 如果预期退休年龄改变，自动重置未来缴费期数为最大值
	if (lastTargetRetireAge !== null && lastTargetRetireAge !== targetRetireAge) {
		futureMonths = maxMonths;
		futureMonthsInput.value = futureMonths;
	}
	lastTargetRetireAge = targetRetireAge;

	futureMonthsInput.min = minMonths;
	futureMonthsInput.max = maxMonths;

	// 如果当前值超出范围，则自动修正
	if (futureMonths < minMonths) {
		futureMonths = minMonths;
		futureMonthsInput.value = futureMonths;
	} else if (futureMonths > maxMonths) {
		futureMonths = maxMonths;
		futureMonthsInput.value = futureMonths;
	}

	const accountResult = predictAccountTotal({
		currentBalance,
		currentSalaryAvg: salaryAvg,
		salaryGrowthRate: salaryGrowth,
		interestRate: bookInterestRate,
		interestGrowthRate: bookInterestGrowth,
		investmentRate: investmentRate,
		retireAge: targetRetireAge,
		YOB: birthYear,
		currentYear: currentYear,
		futureContributionMonths: futureMonths,
		futureContributionGear: futureGear,
		payoutYears: payoutYears,
		avgContributionGear: avgGear,
		contributionType: type
	}, true);

	const yearsToRetire = retireYear - currentYear;
	const retireSalaryAvg = salaryAvg * Math.pow(1 + salaryGrowth, yearsToRetire);
	const m = disbursementMthsOfRetireAge[targetRetireAge] || (targetRetireAge < 40 ? 233 : 56);

	const pensionResult = calculateMonthlyPension({
		retireSalaryAvg,
		avgContributionGear: avgGear,
		totalPayoutYears: payoutYears + futureMonths / 12,
		accountTotal: accountResult.total,
		disbursementMths: m
	});

	const contributionYears = yearsToRetire + payoutYears + 1;
	const totalCost = (function calculateFutureValueOptimized(cost, years, rate) {
		if (years <= 0) return 0;
		// 如果利率為 0，結果就是 cost 本身
		if (rate === 0) return cost;

		const costPerYear = cost / years; // 每一份的大小
		const q = 1 + rate;    // 公比

		// totalValue = costPerYear * ∑[(1+rate)^n] (n为各年，且1≤n≤years)
		const totalValue = costPerYear * q * (Math.pow(q, years) - 1) / rate; // 等比级数和

		return totalValue;
	}(accountResult.cost, contributionYears, investmentRate));
	const breakEvenMths = Math.ceil(totalCost / pensionResult.total);

	document.getElementById('calc-retire-year').textContent = `${retireYear}年`;
	document.getElementById('calc-total-cost').textContent = `${totalCost.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}元`;
	document.getElementById('calc-account-total').textContent = `${accountResult.total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}元`;
	document.getElementById('calc-total-pension').textContent = `${pensionResult.total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}元`;
	document.getElementById('calc-basic-pension').textContent = `${pensionResult.basicPension.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}元`;
	document.getElementById('calc-ind-pension').textContent = `${pensionResult.individualPension.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}元`;
	document.getElementById('calc-break-even-years').textContent = `${Math.floor(breakEvenMths / 12)}年${breakEvenMths % 12}月`;
}
init();
