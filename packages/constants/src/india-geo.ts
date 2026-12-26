import { INDIAN_STATES, type IndianBank, type IndianState } from './india';

/** Major cities / district headquarters per state, for the city dropdown. Users can still type a city not listed. */
export const INDIAN_CITIES: Record<IndianState, readonly string[]> = {
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool', 'Tirupati', 'Rajahmundry', 'Kakinada', 'Kadapa', 'Anantapur', 'Eluru', 'Ongole', 'Vizianagaram', 'Srikakulam', 'Chittoor', 'Machilipatnam', 'Tenali', 'Proddatur', 'Hindupur', 'Bhimavaram', 'Amaravati'],
  'Arunachal Pradesh': ['Itanagar', 'Naharlagun', 'Pasighat', 'Tawang', 'Ziro', 'Bomdila', 'Tezu', 'Along', 'Roing', 'Namsai', 'Khonsa'],
  Assam: ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Tinsukia', 'Tezpur', 'Bongaigaon', 'Dhubri', 'Diphu', 'North Lakhimpur', 'Karimganj', 'Sivasagar', 'Goalpara', 'Barpeta'],
  Bihar: ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga', 'Purnia', 'Arrah', 'Begusarai', 'Katihar', 'Munger', 'Chhapra', 'Bihar Sharif', 'Sasaram', 'Hajipur', 'Siwan', 'Motihari', 'Bettiah', 'Saharsa', 'Buxar', 'Kishanganj'],
  Chhattisgarh: ['Raipur', 'Bhilai', 'Durg', 'Bilaspur', 'Korba', 'Rajnandgaon', 'Raigarh', 'Jagdalpur', 'Ambikapur', 'Dhamtari', 'Mahasamund', 'Kanker'],
  Goa: ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Ponda', 'Bicholim', 'Curchorem', 'Calangute', 'Canacona', 'Quepem'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Gandhinagar', 'Junagadh', 'Anand', 'Navsari', 'Morbi', 'Nadiad', 'Bharuch', 'Vapi', 'Mehsana', 'Porbandar', 'Bhuj', 'Gandhidham', 'Palanpur', 'Valsad', 'Surendranagar'],
  Haryana: ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Yamunanagar', 'Rohtak', 'Hisar', 'Karnal', 'Sonipat', 'Panchkula', 'Bhiwani', 'Sirsa', 'Bahadurgarh', 'Jind', 'Thanesar', 'Kaithal', 'Rewari', 'Palwal', 'Kurukshetra'],
  'Himachal Pradesh': ['Shimla', 'Dharamshala', 'Solan', 'Mandi', 'Kullu', 'Manali', 'Hamirpur', 'Una', 'Bilaspur', 'Chamba', 'Kangra', 'Nahan', 'Palampur', 'Baddi'],
  Jharkhand: ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro Steel City', 'Deoghar', 'Hazaribagh', 'Giridih', 'Ramgarh', 'Phusro', 'Medininagar', 'Chaibasa', 'Dumka', 'Sahibganj'],
  Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Dharwad', 'Belagavi', 'Kalaburagi', 'Davanagere', 'Ballari', 'Vijayapura', 'Shivamogga', 'Tumakuru', 'Raichur', 'Bidar', 'Udupi', 'Hosapete', 'Hassan', 'Mandya', 'Chitradurga', 'Kolar', 'Chikkamagaluru'],
  Kerala: ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam', 'Kannur', 'Alappuzha', 'Kottayam', 'Palakkad', 'Malappuram', 'Kasaragod', 'Pathanamthitta', 'Idukki', 'Wayanad', 'Guruvayur'],
  'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Dewas', 'Satna', 'Ratlam', 'Rewa', 'Katni', 'Singrauli', 'Burhanpur', 'Khandwa', 'Morena', 'Bhind', 'Chhindwara', 'Guna', 'Shivpuri', 'Vidisha', 'Narmadapuram'],
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Chhatrapati Sambhajinagar', 'Solapur', 'Navi Mumbai', 'Kalyan', 'Vasai-Virar', 'Pimpri-Chinchwad', 'Amravati', 'Kolhapur', 'Sangli', 'Jalgaon', 'Akola', 'Latur', 'Dhule', 'Ahilyanagar', 'Chandrapur', 'Parbhani', 'Nanded', 'Ichalkaranji', 'Satara', 'Ratnagiri', 'Wardha', 'Panvel'],
  Manipur: ['Imphal', 'Thoubal', 'Bishnupur', 'Churachandpur', 'Kakching', 'Ukhrul', 'Senapati', 'Tamenglong'],
  Meghalaya: ['Shillong', 'Tura', 'Jowai', 'Nongstoin', 'Williamnagar', 'Baghmara', 'Nongpoh'],
  Mizoram: ['Aizawl', 'Lunglei', 'Champhai', 'Serchhip', 'Kolasib', 'Saiha', 'Lawngtlai'],
  Nagaland: ['Kohima', 'Dimapur', 'Mokokchung', 'Tuensang', 'Wokha', 'Zunheboto', 'Mon', 'Phek'],
  Odisha: ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur', 'Puri', 'Balasore', 'Bhadrak', 'Baripada', 'Jharsuguda', 'Jeypore', 'Angul', 'Bargarh', 'Rayagada', 'Kendrapara'],
  Punjab: ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Pathankot', 'Hoshiarpur', 'Batala', 'Moga', 'Abohar', 'Malerkotla', 'Khanna', 'Phagwara', 'Muktsar', 'Barnala', 'Firozpur', 'Kapurthala', 'Rajpura'],
  Rajasthan: ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner', 'Ajmer', 'Udaipur', 'Bhilwara', 'Alwar', 'Bharatpur', 'Sikar', 'Pali', 'Sri Ganganagar', 'Tonk', 'Kishangarh', 'Beawar', 'Hanumangarh', 'Jhunjhunu', 'Chittorgarh', 'Barmer', 'Jaisalmer', 'Mount Abu'],
  Sikkim: ['Gangtok', 'Namchi', 'Gyalshing', 'Mangan', 'Rangpo', 'Singtam', 'Jorethang'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Tiruppur', 'Vellore', 'Erode', 'Thoothukudi', 'Dindigul', 'Thanjavur', 'Ranipet', 'Sivakasi', 'Karur', 'Ooty', 'Hosur', 'Nagercoil', 'Kanchipuram', 'Kumbakonam', 'Cuddalore', 'Tambaram'],
  Telangana: ['Hyderabad', 'Secunderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam', 'Ramagundam', 'Mahbubnagar', 'Nalgonda', 'Adilabad', 'Suryapet', 'Siddipet', 'Miryalaguda', 'Sangareddy', 'Mancherial'],
  Tripura: ['Agartala', 'Udaipur', 'Dharmanagar', 'Kailashahar', 'Belonia', 'Ambassa', 'Khowai'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Ghaziabad', 'Agra', 'Varanasi', 'Meerut', 'Prayagraj', 'Bareilly', 'Aligarh', 'Moradabad', 'Saharanpur', 'Gorakhpur', 'Noida', 'Greater Noida', 'Firozabad', 'Jhansi', 'Muzaffarnagar', 'Mathura', 'Ayodhya', 'Rampur', 'Shahjahanpur', 'Farrukhabad', 'Mau', 'Hapur', 'Etawah', 'Mirzapur', 'Bulandshahr', 'Sambhal', 'Amroha', 'Hardoi', 'Fatehpur', 'Raebareli', 'Orai', 'Sitapur', 'Bahraich', 'Unnao', 'Jaunpur', 'Lakhimpur', 'Hathras', 'Banda', 'Pilibhit', 'Barabanki', 'Basti', 'Gonda', 'Azamgarh', 'Sultanpur', 'Ballia', 'Deoria'],
  Uttarakhand: ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Rudrapur', 'Kashipur', 'Rishikesh', 'Nainital', 'Mussoorie', 'Almora', 'Pithoragarh', 'Kotdwar', 'Ramnagar', 'Srinagar'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Bardhaman', 'Malda', 'Kharagpur', 'Haldia', 'Darjeeling', 'Baharampur', 'Krishnanagar', 'Jalpaiguri', 'Cooch Behar', 'Bankura', 'Purulia', 'Barasat', 'Bidhannagar', 'Raiganj', 'Medinipur'],
  'Andaman and Nicobar Islands': ['Port Blair', 'Car Nicobar', 'Mayabunder', 'Diglipur', 'Rangat', 'Swaraj Dweep'],
  Chandigarh: ['Chandigarh'],
  'Dadra and Nagar Haveli and Daman and Diu': ['Daman', 'Diu', 'Silvassa'],
  Delhi: ['New Delhi', 'Delhi', 'Dwarka', 'Rohini', 'Saket', 'Karol Bagh', 'Connaught Place', 'Laxmi Nagar', 'Janakpuri', 'Pitampura', 'Vasant Kunj', 'Mayur Vihar', 'Shahdara', 'Narela'],
  'Jammu and Kashmir': ['Srinagar', 'Jammu', 'Anantnag', 'Baramulla', 'Sopore', 'Kathua', 'Udhampur', 'Pulwama', 'Kupwara', 'Rajouri', 'Poonch', 'Gulmarg'],
  Ladakh: ['Leh', 'Kargil'],
  Lakshadweep: ['Kavaratti', 'Agatti', 'Minicoy', 'Amini', 'Andrott'],
  Puducherry: ['Puducherry', 'Karaikal', 'Mahe', 'Yanam'],
};

/**
 * First two digits of PIN codes used in each state (India Post postal circles).
 * Catches a PIN code that doesn't belong to the selected state.
 */
export const STATE_PIN_PREFIXES: Record<IndianState, readonly string[]> = {
  'Andhra Pradesh': ['50', '51', '52', '53'],
  'Arunachal Pradesh': ['78', '79'],
  Assam: ['78'],
  Bihar: ['80', '81', '82', '84', '85'],
  Chhattisgarh: ['49'],
  Goa: ['40'],
  Gujarat: ['36', '37', '38', '39'],
  Haryana: ['12', '13'],
  'Himachal Pradesh': ['17'],
  Jharkhand: ['81', '82', '83'],
  Karnataka: ['56', '57', '58', '59'],
  Kerala: ['67', '68', '69'],
  'Madhya Pradesh': ['45', '46', '47', '48'],
  Maharashtra: ['40', '41', '42', '43', '44'],
  Manipur: ['79'],
  Meghalaya: ['79'],
  Mizoram: ['79'],
  Nagaland: ['79'],
  Odisha: ['75', '76', '77'],
  Punjab: ['14', '15', '16'],
  Rajasthan: ['30', '31', '32', '33', '34'],
  Sikkim: ['73'],
  'Tamil Nadu': ['60', '61', '62', '63', '64', '65', '66'],
  Telangana: ['50'],
  Tripura: ['79'],
  'Uttar Pradesh': ['20', '21', '22', '23', '24', '25', '26', '27', '28'],
  Uttarakhand: ['24', '26'],
  'West Bengal': ['70', '71', '72', '73', '74'],
  'Andaman and Nicobar Islands': ['74'],
  Chandigarh: ['16'],
  'Dadra and Nagar Haveli and Daman and Diu': ['36', '39'],
  Delhi: ['11'],
  'Jammu and Kashmir': ['18', '19'],
  Ladakh: ['19'],
  Lakshadweep: ['68'],
  Puducherry: ['53', '60', '67'],
};

export const pinMatchesState = (pin: string, state: string) => {
  const prefixes = STATE_PIN_PREFIXES[state as IndianState];
  return !prefixes || prefixes.includes(pin.slice(0, 2));
};

/** IFSC bank codes (first 4 letters) — checks that the IFSC belongs to the chosen bank. */
export const BANK_IFSC_PREFIX: Partial<Record<IndianBank, readonly string[]>> = {
  'Bank of Baroda': ['BARB', 'VIJB', 'BKDN'],
  'Bank of India': ['BKID'],
  'Bank of Maharashtra': ['MAHB'],
  'Canara Bank': ['CNRB', 'SYNB'],
  'Central Bank of India': ['CBIN'],
  'Indian Bank': ['IDIB', 'ALLA'],
  'Indian Overseas Bank': ['IOBA'],
  'Punjab & Sind Bank': ['PSIB'],
  'Punjab National Bank': ['PUNB', 'ORBC', 'UTBI'],
  'State Bank of India': ['SBIN'],
  'UCO Bank': ['UCBA'],
  'Union Bank of India': ['UBIN', 'ANDB', 'CORP'],
  'Axis Bank': ['UTIB'],
  'Bandhan Bank': ['BDBL'],
  'City Union Bank': ['CIUB'],
  'CSB Bank': ['CSBK'],
  'DCB Bank': ['DCBL'],
  'Dhanlaxmi Bank': ['DLXB'],
  'Federal Bank': ['FDRL'],
  'HDFC Bank': ['HDFC'],
  'ICICI Bank': ['ICIC'],
  'IDBI Bank': ['IBKL'],
  'IDFC First Bank': ['IDFB'],
  'IndusInd Bank': ['INDB'],
  'Jammu & Kashmir Bank': ['JAKA'],
  'Karnataka Bank': ['KARB'],
  'Karur Vysya Bank': ['KVBL'],
  'Kotak Mahindra Bank': ['KKBK'],
  'Nainital Bank': ['NTBL'],
  'RBL Bank': ['RATN'],
  'South Indian Bank': ['SIBL'],
  'Tamilnad Mercantile Bank': ['TMBL'],
  'YES Bank': ['YESB'],
  'AU Small Finance Bank': ['AUBL'],
  'Equitas Small Finance Bank': ['ESFB'],
  'ESAF Small Finance Bank': ['ESMF'],
  'Jana Small Finance Bank': ['JSFB'],
  'Suryoday Small Finance Bank': ['SURY'],
  'Ujjivan Small Finance Bank': ['UJVN'],
  'Utkarsh Small Finance Bank': ['UTKS'],
  'Airtel Payments Bank': ['AIRP'],
  'Fino Payments Bank': ['FINO'],
  'India Post Payments Bank': ['IPOS'],
  'Jio Payments Bank': ['JIOP'],
  'Paytm Payments Bank': ['PYTM'],
  'Saraswat Co-operative Bank': ['SRCB'],
  'Cosmos Co-operative Bank': ['COSB'],
  'TJSB Sahakari Bank': ['TJSB'],
  Citibank: ['CITI'],
  HSBC: ['HSBC'],
  'Standard Chartered Bank': ['SCBL'],
  'DBS Bank India': ['DBSS', 'LAVB'],
  'Deutsche Bank': ['DEUT'],
  'Barclays Bank': ['BARC'],
  'BNP Paribas': ['BNPA'],
  'JPMorgan Chase Bank': ['CHAS'],
  'Bank of America': ['BOFA'],
};

export const ifscMatchesBank = (ifsc: string, bank: string) => {
  const prefixes = BANK_IFSC_PREFIX[bank as IndianBank];
  return !prefixes || prefixes.includes(ifsc.slice(0, 4).toUpperCase());
};

const STATE_ALIASES: Record<string, IndianState> = {
  orissa: 'Odisha',
  pondicherry: 'Puducherry',
  'nct of delhi': 'Delhi',
  'national capital territory of delhi': 'Delhi',
  'new delhi': 'Delhi',
  uttaranchal: 'Uttarakhand',
  'daman and diu': 'Dadra and Nagar Haveli and Daman and Diu',
  'dadra and nagar haveli': 'Dadra and Nagar Haveli and Daman and Diu',
  'andaman and nicobar': 'Andaman and Nicobar Islands',
};

/** Maps a geocoder region (e.g. "National Capital Territory of Delhi", "Orissa") or old free text to our state list. */
export function matchIndianState(region: string | null | undefined): IndianState | '' {
  if (!region) return '';
  const norm = (v: string) => v.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
  const r = norm(region);
  if (STATE_ALIASES[r]) return STATE_ALIASES[r];
  return INDIAN_STATES.find((s) => norm(s) === r) ?? '';
}
