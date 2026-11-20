export const comparisonCopy = {
  eyebrow: 'STANDARDIZED SPECIFICATIONS',
  title: 'Acecore Powercell Standard Specifications',
  description:
    'Standardized specifications for Prime, Prime Plus, and Ultra, built for the Nigerian grid (230 VAC, 50 Hz).',
  featureHeader: 'Specification',
  chooseLabel: 'Choose',
};

export const comparisonProducts = [
  {
    id: 'prime',
    name: 'Prime',
    subtitle: 'Essential',
    recommended: false,
  },
  {
    id: 'primePlus',
    name: 'Prime+',
    subtitle: 'Best value',
    recommended: true,
  },
  {
    id: 'ultra',
    name: 'Ultra',
    subtitle: 'Maximum',
    recommended: false,
  },
];

export const comparisonSpecificationSections = [
  {
    id: 'power-output',
    title: 'Power output',
    specifications: [
      {
        id: 'rated-output-power',
        label: 'Rated output power',
        values: {
          prime: '1,500 W (1.5 kVA)',
          primePlus: '3,500 W (3.5 kVA)',
          ultra: '5,000 W (5 kVA)',
        },
      },
      {
        id: 'surge-power',
        label: 'Surge power',
        values: {
          prime: '3,000 W for 5 s',
          primePlus: '7,000 W for 5 s',
          ultra: '10,000 W for 5 s',
        },
      },
      {
        id: 'output-voltage',
        label: 'Output voltage',
        values: {
          prime: '230 VAC single phase',
          primePlus: '230 VAC single phase',
          ultra: '230 VAC single phase',
        },
      },
      {
        id: 'output-frequency',
        label: 'Output frequency',
        values: { prime: '50 Hz', primePlus: '50 Hz', ultra: '50 Hz' },
      },
      {
        id: 'waveform',
        label: 'Waveform',
        values: {
          prime: 'Pure sine wave',
          primePlus: 'Pure sine wave',
          ultra: 'Pure sine wave',
        },
      },
      {
        id: 'max-continuous-ac-current',
        label: 'Max continuous AC current',
        values: { prime: '6.5 A', primePlus: '15.2 A', ultra: '21.7 A' },
      },
      {
        id: 'recommended-ac-breaker',
        label: 'Recommended AC breaker',
        values: { prime: '10 A', primePlus: '20 A', ultra: '32 A' },
      },
      {
        id: 'inverter-efficiency',
        label: 'Inverter efficiency',
        values: { prime: '95%', primePlus: '95%', ultra: '95%' },
      },
      {
        id: 'transfer-time',
        label: 'Transfer time',
        values: { prime: '10 ms', primePlus: '10 ms', ultra: '10 ms' },
      },
    ],
  },
  {
    id: 'battery-and-charging',
    title: 'Battery and charging',
    specifications: [
      {
        id: 'chemistry',
        label: 'Chemistry',
        values: {
          prime: 'LiFePO4, CATL 3.2 V cells',
          primePlus: 'LiFePO4, CATL 3.2 V cells',
          ultra: 'LiFePO4, CATL 3.2 V cells',
        },
      },
      {
        id: 'configuration',
        label: 'Configuration',
        values: { prime: '16S', primePlus: '16S', ultra: '16S' },
      },
      {
        id: 'nominal-pack-voltage',
        label: 'Nominal pack voltage',
        values: { prime: '51.2 V', primePlus: '51.2 V', ultra: '51.2 V' },
      },
      {
        id: 'charge-voltage',
        label: 'Charge voltage',
        values: { prime: '54.8 V', primePlus: '54.8 V', ultra: '54.8 V' },
      },
      {
        id: 'nominal-energy',
        label: 'Nominal energy',
        values: { prime: '3 kWh', primePlus: '5 kWh', ultra: '10 kWh' },
      },
      {
        id: 'pack-capacity',
        label: 'Pack capacity',
        values: { prime: '58.6 Ah', primePlus: '97.7 Ah', ultra: '195.3 Ah' },
      },
      {
        id: 'depth-of-discharge',
        label: 'Depth of discharge',
        values: { prime: '98%', primePlus: '98%', ultra: '98%' },
      },
      {
        id: 'usable-energy',
        label: 'Usable energy',
        values: { prime: '2.94 kWh', primePlus: '4.9 kWh', ultra: '9.8 kWh' },
      },
      {
        id: 'cycle-life',
        label: 'Cycle life',
        values: {
          prime: '8,000 cycles',
          primePlus: '8,000 cycles',
          ultra: '8,000 cycles',
        },
      },
      {
        id: 'max-charge-current',
        label: 'Max charge current',
        values: { prime: '30 A', primePlus: '50 A', ultra: '50 A' },
      },
      {
        id: 'charger-efficiency',
        label: 'Charger efficiency',
        values: { prime: '95%', primePlus: '95%', ultra: '95%' },
      },
    ],
  },
  {
    id: 'solar-input',
    title: 'Solar input',
    specifications: [
      {
        id: 'panels',
        label: 'Panels',
        values: {
          prime: '2 × Jinko Tiger Neo 410 W',
          primePlus: '3 × Jinko Tiger Neo 610 W',
          ultra: '6 × Jinko Tiger Neo 610 W',
        },
      },
      {
        id: 'string-layout',
        label: 'String layout',
        values: {
          prime: '2 in series',
          primePlus: '3 in series',
          ultra: '3 in series × 2 strings',
        },
      },
      {
        id: 'total-pv-capacity',
        label: 'Total PV capacity',
        values: { prime: '820 Wp', primePlus: '1,830 Wp', ultra: '3,660 Wp' },
      },
      {
        id: 'max-pv-input-voltage',
        label: 'Max PV input voltage',
        values: { prime: '600 VDC', primePlus: '600 VDC', ultra: '600 VDC' },
      },
      {
        id: 'array-voltage-vmp',
        label: 'Array voltage at max power (Vmp)',
        values: { prime: '62.3 V', primePlus: '136.8 V', ultra: '136.8 V' },
      },
      {
        id: 'array-open-circuit-voltage-voc',
        label: 'Array open-circuit voltage (Voc)',
        values: { prime: '75.5 V', primePlus: '165.8 V', ultra: '165.8 V' },
      },
      {
        id: 'array-operating-current-imp',
        label: 'Array operating current (Imp)',
        values: { prime: '13.2 A', primePlus: '13.4 A', ultra: '26.8 A' },
      },
      {
        id: 'array-short-circuit-current-isc',
        label: 'Array short-circuit current (Isc)',
        values: { prime: '13.9 A', primePlus: '14.1 A', ultra: '28.2 A' },
      },
      {
        id: 'min-mppt-input-current-rating',
        label: 'Min MPPT input current rating',
        values: { prime: '17.4 A', primePlus: '17.6 A', ultra: '35.3 A' },
      },
      {
        id: 'dc-ac-ratio',
        label: 'DC/AC ratio',
        values: { prime: '0.55', primePlus: '0.52', ultra: '0.73' },
      },
      {
        id: 'estimated-daily-solar-yield',
        label: 'Estimated daily solar yield',
        values: { prime: '3.0 kWh', primePlus: '6.6 kWh', ultra: '13.2 kWh' },
      },
    ],
  },
  {
    id: 'physical-connectivity-warranty',
    title: 'Physical, connectivity and warranty',
    specifications: [
      {
        id: 'dimensions',
        label: 'Dimensions (H × W × T)',
        values: {
          prime: '565 × 365 × 145 mm',
          primePlus: '755 × 455 × 145 mm',
          ultra: '945 × 615 × 145 mm',
        },
      },
      {
        id: 'weight',
        label: 'Weight',
        values: {
          prime: '38 kg (83.8 lb)',
          primePlus: '64 kg (141.1 lb)',
          ultra: '106 kg (233.7 lb)',
        },
      },
      {
        id: 'body',
        label: 'Body',
        values: {
          prime: 'White body, black sides',
          primePlus: 'White body, black sides',
          ultra: 'White body, black sides',
        },
      },
      {
        id: 'monitoring',
        label: 'Monitoring',
        values: {
          prime: 'Acecore Powercore app over Wi-Fi',
          primePlus: 'Acecore Powercore app over Wi-Fi',
          ultra: 'Acecore Powercore app over Wi-Fi',
        },
      },
      {
        id: 'reset',
        label: 'Reset',
        values: {
          prime: 'BMS hard reset button',
          primePlus: 'BMS hard reset button',
          ultra: 'BMS hard reset button',
        },
      },
      {
        id: 'warranty',
        label: 'Warranty',
        values: { prime: '3 years', primePlus: '3 years', ultra: '3 years' },
      },
    ],
  },
];

export const comparisonNotes = [
  {
    id: 'specification-notes',
    title: 'Notes',
    items: [
      'Solar figures are calculated from the JinkoSolar Tiger Neo datasheets.',
      'Daily solar yield is estimated at 4.5 peak sun hours (about Lagos) with 20% system losses; northern sites yield more.',
      'Every array’s cold-morning Voc stays well under the 600 VDC limit.',
      'Prime and Prime Plus sizes are nominal, derived from the outer casing CAD.',
    ],
  },
  {
    id: 'engineering-notes',
    title: 'Engineering notes',
    items: [
      'Prime is capped at 30 A. That is about 0.5C on its 58.6 Ah pack, in line with the standard LiFePO4 charge rate. It still puts about 1.6 kW into the battery, more than Prime’s 820 Wp array produces.',
      'At 50 A and 54.8 V, the charger can put about 2.7 kW into the battery. That absorbs all of the Prime Plus array, and nearly all of the Ultra array at midday. A full Ultra refill takes about 3.6 hours at full charge rate.',
    ],
  },
];

export const defaultComparisonProductId = 'primePlus';
