/**
 * Complete List of 36 Nigerian States + FCT and Their Respective Capitals
 * GlobalBizMart Location Intelligence
 */

export interface NigerianStateData {
  state: string;
  capital: string;
  zone: string;
  popularCities?: string[];
}

export const NIGERIAN_STATES_AND_CAPITALS: NigerianStateData[] = [
  { state: 'Abia', capital: 'Umuahia', zone: 'South East', popularCities: ['Aba', 'Umuahia', 'Ohafia'] },
  { state: 'Adamawa', capital: 'Yola', zone: 'North East', popularCities: ['Yola', 'Mubi', 'Jimeta'] },
  { state: 'Akwa Ibom', capital: 'Uyo', zone: 'South South', popularCities: ['Uyo', 'Eket', 'Ikot Ekpene'] },
  { state: 'Anambra', capital: 'Awka', zone: 'South East', popularCities: ['Onitsha', 'Nnewi', 'Awka'] },
  { state: 'Bauchi', capital: 'Bauchi', zone: 'North East', popularCities: ['Bauchi', 'Azare', 'Misau'] },
  { state: 'Bayelsa', capital: 'Yenagoa', zone: 'South South', popularCities: ['Yenagoa', 'Brass', 'Ogbia'] },
  { state: 'Benue', capital: 'Makurdi', zone: 'North Central', popularCities: ['Makurdi', 'Gboko', 'Otukpo'] },
  { state: 'Borno', capital: 'Maiduguri', zone: 'North East', popularCities: ['Maiduguri', 'Biu', 'Bama'] },
  { state: 'Cross River', capital: 'Calabar', zone: 'South South', popularCities: ['Calabar', 'Ikom', 'Ogoja'] },
  { state: 'Delta', capital: 'Asaba', zone: 'South South', popularCities: ['Warri', 'Asaba', 'Sapele', 'Ughelli'] },
  { state: 'Ebonyi', capital: 'Abakaliki', zone: 'South East', popularCities: ['Abakaliki', 'Afikpo', 'Onueke'] },
  { state: 'Edo', capital: 'Benin City', zone: 'South South', popularCities: ['Benin City', 'Auchi', 'Ekpoma'] },
  { state: 'Ekiti', capital: 'Ado Ekiti', zone: 'South West', popularCities: ['Ado Ekiti', 'Ikere', 'Ijero'] },
  { state: 'Enugu', capital: 'Enugu', zone: 'South East', popularCities: ['Enugu', 'Nsukka', 'Oji River'] },
  { state: 'FCT (Abuja)', capital: 'Abuja', zone: 'North Central', popularCities: ['Garki', 'Wuse', 'Maitama', 'Gwarinpa', 'Kubwa'] },
  { state: 'Gombe', capital: 'Gombe', zone: 'North East', popularCities: ['Gombe', 'Kaltungo', 'Dukku'] },
  { state: 'Imo', capital: 'Owerri', zone: 'South East', popularCities: ['Owerri', 'Orlu', 'Okigwe'] },
  { state: 'Jigawa', capital: 'Dutse', zone: 'North West', popularCities: ['Dutse', 'Hadejia', 'Kazaure'] },
  { state: 'Kaduna', capital: 'Kaduna', zone: 'North West', popularCities: ['Kaduna', 'Zaria', 'Kafanchan'] },
  { state: 'Kano', capital: 'Kano', zone: 'North West', popularCities: ['Kano City', 'Fagge', 'Dala', 'Gwale'] },
  { state: 'Katsina', capital: 'Katsina', zone: 'North West', popularCities: ['Katsina', 'Daura', 'Funtua'] },
  { state: 'Kebbi', capital: 'Birnin Kebbi', zone: 'North West', popularCities: ['Birnin Kebbi', 'Argungu', 'Yauri'] },
  { state: 'Kogi', capital: 'Lokoja', zone: 'North Central', popularCities: ['Lokoja', 'Okene', 'Kabba'] },
  { state: 'Kwara', capital: 'Ilorin', zone: 'North Central', popularCities: ['Ilorin', 'Offa', 'Omu-Aran'] },
  { state: 'Lagos', capital: 'Ikeja', zone: 'South West', popularCities: ['Ikeja', 'Lekki', 'Victoria Island', 'Surulere', 'Yaba', 'Ikorodu'] },
  { state: 'Nasarawa', capital: 'Lafia', zone: 'North Central', popularCities: ['Lafia', 'Keffi', 'Akwanga', 'Karu'] },
  { state: 'Niger', capital: 'Minna', zone: 'North Central', popularCities: ['Minna', 'Bida', 'Suleja', 'Kontagora'] },
  { state: 'Ogun', capital: 'Abeokuta', zone: 'South West', popularCities: ['Abeokuta', 'Ijebu Ode', 'Sagamu', 'Ota'] },
  { state: 'Ondo', capital: 'Akure', zone: 'South West', popularCities: ['Akure', 'Ondo Town', 'Owo', 'Ikare'] },
  { state: 'Osun', capital: 'Osogbo', zone: 'South West', popularCities: ['Osogbo', 'Ile-Ife', 'Ilesa', 'Ede'] },
  { state: 'Oyo', capital: 'Ibadan', zone: 'South West', popularCities: ['Ibadan', 'Ogbomoso', 'Oyo Town', 'Iseyin'] },
  { state: 'Plateau', capital: 'Jos', zone: 'North Central', popularCities: ['Jos', 'Bukuru', 'Pankshin'] },
  { state: 'Rivers', capital: 'Port Harcourt', zone: 'South South', popularCities: ['Port Harcourt', 'Obio-Akpor', 'Bonny', 'Eleme'] },
  { state: 'Sokoto', capital: 'Sokoto', zone: 'North West', popularCities: ['Sokoto', 'Tambuwal', 'Wamakko'] },
  { state: 'Taraba', capital: 'Jalingo', zone: 'North East', popularCities: ['Jalingo', 'Wukari', 'Bali'] },
  { state: 'Yobe', capital: 'Damaturu', zone: 'North East', popularCities: ['Damaturu', 'Potiskum', 'Gashua'] },
  { state: 'Zamfara', capital: 'Gusau', zone: 'North West', popularCities: ['Gusau', 'Kaura Namoda', 'Talata Mafara'] }
];

export function matchesNigerianLocation(
  selectedLocation: string,
  fields: Array<string | undefined | null>
): boolean {
  if (!selectedLocation || selectedLocation === 'All') return true;
  const target = selectedLocation.trim().toLowerCase();
  const stateData = NIGERIAN_STATES_AND_CAPITALS.find(
    (s) => s.state.toLowerCase() === target || s.capital.toLowerCase() === target
  );

  const keywords = new Set<string>([target]);
  if (stateData) {
    keywords.add(stateData.state.toLowerCase());
    keywords.add(stateData.capital.toLowerCase());
    if (stateData.state.toLowerCase().includes('fct')) {
      keywords.add('fct');
      keywords.add('abuja');
    }
    stateData.popularCities?.forEach((c) => keywords.add(c.toLowerCase()));
  }

  return fields.some((field) => {
    if (!field) return false;
    const normalized = field.toLowerCase();
    for (const kw of keywords) {
      if (normalized.includes(kw)) return true;
    }
    return false;
  });
}

