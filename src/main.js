import { calculateRetirement } from './logic/retirement.js';
import { predictAccountTotal } from './logic/account.js';
import { calculateMonthlyPension } from './logic/pension.js';
import { delayedAge } from './policies/delayed_retirement.js';
import { payoutStandard, disbursementMthsOfRetireAge } from './policies/pension_system.js';

// Initial state and selection population
function init() {
	const personnelSelect = document.getElementById('personnel-type');
	Object.entries(delayedAge).forEach(([key, val]) => {
		const opt = document.createElement('option');
		opt.value = key;
		opt.textContent = val.label;
		personnelSelect.appendChild(opt);
	});

	const pensionTypeSelect = document.getElementById('pension-type');
	Object.entries(payoutStandard).forEach(([key, val]) => {
		const opt = document.createElement('option');
		opt.value = key;
		opt.textContent = val.label;
		pensionTypeSelect.appendChild(opt);
	});

	// Add event listeners for retirement calculation
	document.getElementById('birth-date').addEventListener('input', updateRetirement);
	document.getElementById('personnel-type').addEventListener('change', updateRetirement);

	// Add event listeners for pension calculation
	const pensionInputs = [
		'pension-type', 'current-balance', 'payout-months', 'avg-gear',
		'salary-avg', 'retire-target-age', 'birth-year', 'future-gear',
		'future-months', 'salary-growth', 'book-interest-rate',
		'investment-rate', 'book-interest-growth', 'investment-growth'
	];
	pensionInputs.forEach(id => {
		const el = document.getElementById(id);
		el.addEventListener('input', updatePension);
	});

	// Initial calculations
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

function updatePension() {
	const type = document.getElementById('pension-type').value;
	const currentBalance = Number(document.getElementById('current-balance').value);
	const payoutMonths = Number(document.getElementById('payout-months').value);
	const avgGear = Number(document.getElementById('avg-gear').value);
	const salaryAvg = Number(document.getElementById('salary-avg').value);
	const targetRetireAge = Number(document.getElementById('retire-target-age').value);
	const birthYear = Number(document.getElementById('birth-year').value);

	const futureGear = Number(document.getElementById('future-gear').value);
	const futureMonths = Number(document.getElementById('future-months').value);
	const salaryGrowth = Number(document.getElementById('salary-growth').value) / 100;
	const bookInterestRate = Number(document.getElementById('book-interest-rate').value) / 100;
	const investmentRate = Number(document.getElementById('investment-rate').value) / 100;
	const bookInterestGrowth = Number(document.getElementById('book-interest-growth').value) / 100;
	const investmentGrowth = Number(document.getElementById('investment-growth').value) / 100;

	const currentYear = new Date().getFullYear();

	// 1. Predict Account Total
	const accountResult = predictAccountTotal({
		currentBalance,
		currentSalaryAvg: salaryAvg,
		salaryGrowthRate: salaryGrowth,
		interestRate: bookInterestRate,
		interestGrowthRate: bookInterestGrowth,
		investmentReturneRate: investmentRate,
		investmentReturneRateGrowthRate: investmentGrowth,
		retireAge: targetRetireAge,
		YOB: birthYear,
		currentYear: currentYear,
		futureContributionMonths: futureMonths,
		contributionGear: futureGear,
		contributionType: type
	}, true);

	// 2. Final Salary at retirement (estimate)
	const retireYear = birthYear + targetRetireAge;
	const yearsToRetire = retireYear - currentYear;
	// We use the salary at retirement year (actually should be the year before retirement for basis)
	const retireSalaryAvg = salaryAvg * Math.pow(1 + salaryGrowth, yearsToRetire);

	// 3. Disbursement Months
	const m = disbursementMthsOfRetireAge[targetRetireAge] || (targetRetireAge < 40 ? 233 : 56);

	// 4. Monthly Pension
	const pensionResult = calculateMonthlyPension({
		retireSalaryAvg,
		avgContributionGear: avgGear,
		totalPayoutYears: (payoutMonths + futureMonths) / 12,
		accountTotal: accountResult.total,
		disbursementMths: m
	});

	document.getElementById('calc-retire-year').textContent = `${retireYear}年`;
	document.getElementById('calc-account-total').textContent = `${accountResult.total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}元`;
	document.getElementById('calc-total-pension').textContent = `${pensionResult.total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}元`;
	document.getElementById('calc-basic-pension').textContent = `${pensionResult.basicPension.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}元`;
	document.getElementById('calc-ind-pension').textContent = `${pensionResult.individualPension.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}元`;
}

// Start the app
init();
