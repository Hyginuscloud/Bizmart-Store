import { LocationRegistry, StayOwnerRole, StayType } from '../types/marketplace';

export const STAY_TYPE_OPTIONS: { id: StayType; label: string; isAnnual?: boolean }[] = [
  { id: 'airbnb_style', label: 'Airbnb-Style Accommodation' },
  { id: 'short_let', label: 'Short-Let Apartment' },
  { id: 'serviced_apartment', label: 'Serviced Apartment' },
  { id: 'furnished_apartment', label: 'Furnished Apartment' },
  { id: 'holiday_apartment', label: 'Holiday Apartment' },
  { id: 'self_contained', label: 'Self-Contained Apartment' },
  { id: 'studio_apartment', label: 'Studio Apartment' },
  { id: 'duplex', label: 'Duplex' },
  { id: 'vacation_home', label: 'Vacation Home' },
  { id: 'hotel_room', label: 'Hotel-Style Room' },
  { id: 'private_room', label: 'Private Room' },
  { id: 'guest_room', label: 'Guest Room' },
  { id: 'bed_and_breakfast', label: 'Bed & Breakfast' },
  { id: 'daily_accommodation', label: 'Daily Accommodation' },
  { id: 'weekly_accommodation', label: 'Weekly Accommodation' },
  { id: 'monthly_accommodation', label: 'Monthly Accommodation' },
  { id: 'yearly_accommodation', label: 'Yearly Accommodation', isAnnual: true },
  { id: 'shop_rental', label: 'Commercial Shop Rental', isAnnual: true }
];

export const STAY_TYPE_LABEL_MAP: Record<StayType, string> = STAY_TYPE_OPTIONS.reduce(
  (acc, item) => {
    acc[item.id] = item.label;
    return acc;
  },
  {} as Record<StayType, string>
);

export const STAY_OWNER_ROLES: StayOwnerRole[] = [
  'Property Owner',
  'Landlord',
  'Property Manager',
  'Accommodation Agent'
];

export const STANDARD_ACCOMMODATION_FACILITIES: string[] = [
  'Wi-Fi',
  'Air conditioning',
  'Swimming pool',
  'Parking',
  'Kitchen',
  'Washing machine',
  'Television',
  'Security',
  'Generator or backup power',
  '24-hour water',
  'Balcony',
  'Garden',
  'Gym',
  'Elevator',
  'Furnished rooms',
  'Breakfast'
];

export const PROPERTY_PHOTO_AREAS: string[] = [
  'Living room',
  'Bedrooms',
  'Bathrooms',
  'Kitchen',
  'Exterior',
  'Swimming pool',
  'Parking',
  'Other'
];

export const PRIORITY_NIGERIAN_CITIES: string[] = [
  'Lagos',
  'Abuja',
  'Owerri',
  'Port Harcourt',
  'Enugu',
  'Onitsha',
  'Aba',
  'Uyo',
  'Calabar',
  'Benin City',
  'Kano',
  'Ibadan'
];

export const INITIAL_LOCATION_REGISTRY: LocationRegistry = {
  countries: ['Nigeria', 'Ghana', 'Kenya', 'South Africa', 'United Kingdom', 'United States', 'Canada'],
  states: [
    'Lagos',
    'FCT Abuja',
    'Imo',
    'Rivers',
    'Enugu',
    'Anambra',
    'Abia',
    'Akwa Ibom',
    'Cross River',
    'Edo',
    'Kano',
    'Oyo',
    'Ogun',
    'Delta',
    'Kaduna',
    'Ebonyi'
  ],
  cities: [
    ...PRIORITY_NIGERIAN_CITIES,
    'Asaba',
    'Warri',
    'Abeokuta',
    'Awka',
    'Nnewi',
    'Umuahia',
    'Kaduna',
    'Jos',
    'Ilorin',
    'Akure'
  ],
  neighbourhoods: [
    'Lekki Phase 1',
    'Victoria Island',
    'Ikoyi',
    'Ikeja GRA',
    'Yaba',
    'Ajah',
    'Surulere',
    'Wuse 2',
    'Maitama',
    'Gwarinpa',
    'Garki',
    'New Owerri',
    'Ikenegbu',
    'Aladinma',
    'GRA Phase 2',
    'Trans-Amadi',
    'Independence Layout',
    'New Haven',
    'GRA Onitsha',
    'Ewet Housing Estate',
    'GRA Benin City',
    'Bodija'
  ]
};

export const isAnnualStayType = (stayType: StayType): boolean =>
  stayType === 'yearly_accommodation' || stayType === 'shop_rental';
