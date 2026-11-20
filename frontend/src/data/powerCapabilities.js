export const powerCapabilitiesCopy = {
  eyebrow: 'WHAT THEY CAN POWER',
  title: 'Real energy for real life.',
  description:
    'From everyday essentials to high-demand appliances, see what each Powercell can carry and keep running.',
};

export const powerCapabilityModels = [
  {
    id: 'powercell',
    name: 'Powercell Prime',
    powerRating: '1.5kVA Output · 3kWh Capacity',
    description: 'Reliable backup for your everyday essentials.',
    accent: 'brand',
    appliances: [
      { name: 'LED Lights', power: '10W each', runtime: 'Up to 150 hours' },
      { name: 'Wi-Fi Router', power: '10W', runtime: 'Up to 150 hours' },
      { name: 'Phone Charging', power: '10W', runtime: 'Up to 150 charges' },
      { name: 'Laptop', power: '50W', runtime: 'Up to 30 hours' },
      { name: 'Fans', power: '50W each', runtime: 'Up to 30 hours' },
      { name: 'TV (LED)', power: '100W', runtime: 'Up to 15 hours' },
      // { name: 'Refrigerator (Efficient)', power: '150W', runtime: 'Up to 10 hours' },
      // { name: 'Microwave', power: '800W', runtime: 'Up to 3 hours' },
      // { name: 'Air Conditioner (1HP)', power: '900W', runtime: 'Up to 2–3 hours' },
      // { name: 'Water Pump', power: '750W', runtime: 'Up to 3 hours' },
    ],
    bestFor: 'Essential devices and short backup needs.',
  },
  {
    id: 'powercell-prime',
    name: 'Powercell Prime+',
    powerRating: '3.5kVA Output · 5kWh Capacity',
    description: 'More power for a more connected home.',
    accent: 'brand',
    appliances: [
      { name: 'LED Lights', power: '10W each', runtime: 'Up to 40 hours' },
      { name: 'Wi-Fi Router', power: '10W', runtime: 'Up to 40 hours' },
      { name: 'Phone Charging', power: '10W', runtime: 'Up to 40 charges' },
      { name: 'Laptop', power: '50W', runtime: 'Up to 8 hours' },
      { name: 'Fans', power: '50W each', runtime: 'Up to 8 hours' },
      { name: 'TV (LED)', power: '100W', runtime: 'Up to 4 hours' },
      { name: 'Refrigerator (Efficient)', power: '150W', runtime: 'Up to 3 hours' },
    ],
    bestFor: 'Extended backup and everyday home use',
  },
  {
    id: 'powercell-prime-plus',
    name: 'Powercell Ultra',
    powerRating: '5kVA Output · 10kWh Capacity',
    description: 'Higher capacity for homes and businesses.',
    accent: 'accent',
    appliances: [
      { name: 'LED Lights', power: '10W each', runtime: 'Up to 80 hours' },
      { name: 'Wi-Fi Router', power: '10W', runtime: 'Up to 80 hours' },
      { name: 'Phone Charging', power: '10W', runtime: 'Up to 80 charges' },
      { name: 'Laptop', power: '50W', runtime: 'Up to 16 hours' },
      { name: 'Fans', power: '50W each', runtime: 'Up to 16 hours' },
      { name: 'TV (LED)', power: '100W', runtime: 'Up to 8 hours' },
      { name: 'Refrigerator (Efficient)', power: '150W', runtime: 'Up to 6 hours' },
      { name: 'Microwave', power: '800W', runtime: 'Up to 1 hour' },
    ],
    bestFor: 'Whole-home backup and high-demand devices',
  },
];
