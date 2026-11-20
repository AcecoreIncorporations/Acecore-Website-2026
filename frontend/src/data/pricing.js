export const pricingModes = [
  { id: 'powercell', label: 'Powercell Only' },
  { id: 'solar', label: 'Solar Included' },
];

export const pricingCopy = {
  eyebrow: 'PRICING',
  title: 'Choose the Right Powercell for You.',
  description:
    'Compare Powercell models and choose the system that fits your energy needs.',
  cta: 'Get Your Powercell',
  instalmentLabel: 'Payment Plans',
};

const instalmentTerms = [
  { months: 3, rate: 0.07, label: '3 Months (+7% interest)' },
  { months: 4, rate: 0.1, label: '4 Months (+10% interest)' },
  { months: 5, rate: 0.13, label: '5 Months (+13% interest)' },
];

function calculateInstalments(prices) {
  return Object.fromEntries(
    Object.entries(prices).map(([mode, price]) => [
      mode,
      instalmentTerms.map(({ months, rate, label }) => ({
        label,
        amount: `₦${Math.round((price * (1 + rate)) / months).toLocaleString('en-NG')}`,
      })),
    ]),
  );
}

function createPlan({ id, name, solarPrice, powercellPrice, specs, solarSpecs }) {
  const prices = {
    solar: solarPrice,
    powercell: powercellPrice,
  };

  return {
    id,
    name,
    amount: solarPrice,
    prices: Object.fromEntries(
      Object.entries(prices).map(([mode, price]) => [
        mode,
        `₦${price.toLocaleString('en-NG')}`,
      ]),
    ),
    specs,
    solarSpecs,
    instalments: calculateInstalments(prices),
  };
}

export const pricingPlans = [
  createPlan({
    id: 'prime',
    name: 'POWERCELL PRIME',
    solarPrice: 1_150_000,
    powercellPrice: 950_000,
    specs: ['1.5kVA Output', '3kWh Capacity'],
    solarSpecs: ['Two 400w Solar Panels'],
  }),
  createPlan({
    id: 'prime-plus',
    name: 'POWERCELL PRIME+',
    solarPrice: 2_850_000,
    powercellPrice: 2_400_000,
    specs: ['3.5kVA Output', '5kWh Capacity'],
    solarSpecs: ['Three 610w Solar Panels'],
  }),
  createPlan({
    id: 'ultra',
    name: 'POWERCELL ULTRA+',
    solarPrice: 5_200_000,
    powercellPrice: 4_300_000,
    specs: ['5kVA Output', '10kWh Capacity'],
    solarSpecs: ['Six 610w Solar Panels'],
  }),
];
