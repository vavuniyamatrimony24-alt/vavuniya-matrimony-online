const RASIS = ['மேஷம்','ரிஷபம்','மிதுனம்','கடகம்','சிம்மம்','கன்னி','துலாம்','விருச்சிகம்','தனுசு','மகரம்','கும்பம்','மீனம்'];
const NAKSHATRAS = ['அசுவினி','பரணி','கார்த்திகை','ரோகிணி','மிருகசீரிடம்','திருவாதிரை','புனர்பூசம்','பூசம்','ஆயில்யம்','மகம்','பூரம்','உத்திரம்','அஸ்தம்','சித்திரை','சுவாதி','விசாகம்','அனுஷம்','கேட்டை','மூலம்','பூராடம்','உத்திராடம்','திருவோணம்','அவிட்டம்','சதயம்','பூரட்டாதி','உத்திரட்டாதி','ரேவதி'];
const DISTRICTS = ['Ampara','Anuradhapura','Badulla','Batticaloa','Colombo','Galle','Gampaha','Hambantota','Jaffna','Kalutara','Kandy','Kegalle','Kilinochchi','Kurunegala','Mannar','Matale','Matara','Monaragala','Mullaitivu','Nuwara Eliya','Polonnaruwa','Puttalam','Ratnapura','Trincomalee','Vavuniya'];
// ISO 3166-1 alpha-2 country codes. Sri Lanka is excluded from the foreign-country selector.
const COUNTRY_CODES = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
const displayNames = new Intl.DisplayNames(['en'], {type:'region'});
const countries = COUNTRY_CODES.map(code => ({code, name:displayNames.of(code)})).filter(x => x.name && x.code !== 'LK').sort((a,b)=>a.name.localeCompare(b.name));
const form = document.getElementById('applicationForm');
const byId = id => document.getElementById(id);
const addOptions = (select, values, label = v => v) => values.forEach(value => { const option=document.createElement('option'); option.value=value; option.textContent=label(value); select.appendChild(option); });
addOptions(byId('rasi'), RASIS);
addOptions(byId('nakshatra'), NAKSHATRAS);
addOptions(byId('presentDistrict'), DISTRICTS);
const birthCountry = byId('birthCountry');
const allCountries = [{code:'LK',name:'Sri Lanka'}, ...countries].sort((a,b)=>a.name.localeCompare(b.name));
allCountries.forEach(c=>{const o=document.createElement('option');o.value=c.name;o.textContent=c.name;birthCountry.appendChild(o)});
addOptions(byId('presentForeignCountry'), countries.map(c=>c.name));

function updatePresentCountry(){
  const type = form.elements.present_country_type.value;
  const isSriLanka = type === 'Sri Lanka';
  byId('districtField').classList.toggle('hidden', !isSriLanka);
  byId('foreignCountryField').classList.toggle('hidden', isSriLanka);
  byId('presentDistrict').required = isSriLanka;
  byId('presentForeignCountry').required = !isSriLanka;
  if(isSriLanka) byId('presentForeignCountry').value='';
  else byId('presentDistrict').value='';
}
form.querySelectorAll('input[name="present_country_type"]').forEach(el=>el.addEventListener('change',updatePresentCountry));
updatePresentCountry();

function showFileName(inputId, targetId){
  const file=byId(inputId).files[0];
  byId(targetId).textContent=file ? `${file.name} (${(file.size/1024/1024).toFixed(2)} MB)` : 'No file selected';
}
byId('horoscope').addEventListener('change',()=>showFileName('horoscope','horoscopeName'));
byId('photo').addEventListener('change',()=>{
  showFileName('photo','photoName');
  const file=byId('photo').files[0], preview=byId('photoPreview');
  if(file && file.type.startsWith('image/')){preview.src=URL.createObjectURL(file);preview.classList.remove('hidden')}else{preview.removeAttribute('src');preview.classList.add('hidden')}
});
byId('year').textContent=new Date().getFullYear();

const setMessage=(text,kind)=>{const el=byId('formMessage');el.textContent=text;el.className=kind==='success'?'message-success':'message-error'};
const validPhone=value=>/^\+?[0-9][0-9\s().-]{6,22}$/.test(value.trim()) && value.replace(/\D/g,'').length>=7;
const validFile=(file,allowed)=>file && allowed.includes(file.type) && file.size>0 && file.size<=1.5*1024*1024;
let currentSubmissionToken = crypto.randomUUID();

form.addEventListener('submit',async event=>{
  event.preventDefault();
  setMessage('','');
  if(!form.reportValidity()) return;
  const data=new FormData(form);
  if(!validPhone(data.get('phone_number'))){setMessage('Please enter a valid phone number with country code. / சரியான தொலைபேசி எண்ணை உள்ளிடவும்.');return}
  const dob=new Date(`${data.get('date_of_birth')}T00:00:00`);
  if(Number.isNaN(dob.getTime()) || dob >= new Date()){setMessage('Please enter a valid date of birth. / சரியான பிறந்த திகதியை உள்ளிடவும்.');return}
  const horoscope=byId('horoscope').files[0], photo=byId('photo').files[0];
  if(!validFile(horoscope,['application/pdf','image/jpeg','image/png'])){setMessage('Horoscope must be PDF, JPG or PNG and no larger than 1.5 MB. / ஜாதகக் கோப்பு சரியான வடிவில் இருக்க வேண்டும்.');return}
  if(!validFile(photo,['image/jpeg','image/png'])){setMessage('Photo must be JPG or PNG and no larger than 1.5 MB. / புகைப்படம் JPG அல்லது PNG ஆக இருக்க வேண்டும்.');return}
  const type=data.get('present_country_type');
  const presentCountry=type==='Sri Lanka'?'Sri Lanka':data.get('present_foreign_country');
  if(type==='Foreign Country' && (!presentCountry || presentCountry==='Sri Lanka')){setMessage('Please select a foreign country. / வெளிநாட்டு நாட்டைத் தெரிவுசெய்க.');return}
  if(type==='Sri Lanka' && !data.get('present_district')){setMessage('Please select your district. / மாவட்டத்தைத் தெரிவுசெய்க.');return}
  const submissionToken=currentSubmissionToken;
  const button=byId('submitButton');button.disabled=true;button.querySelector('.spinner').classList.remove('hidden');button.querySelector('.button-label').textContent='Submitting… / சமர்ப்பிக்கப்படுகிறது…';
  try{
    const payload=new FormData();
    const fields=['phone_number','full_name','gender','marital_status','date_of_birth','birth_time','caste','religion','rasi','nakshatra','education','occupation','height','weight','birth_place','birth_country','present_address','gandharvan_name','mother_name','family_information','siblings_information','general_requirement','requirement_details'];
    // Keep a local copy only long enough to prepare the admin WhatsApp message.
    const submittedValues=Object.fromEntries(fields.map(key=>[key,String(data.get(key)||'')]));
    submittedValues.present_country=presentCountry;
    submittedValues.present_district=type==='Sri Lanka'?String(data.get('present_district')||''):'';

    fields.forEach(key=>payload.append(key,String(data.get(key)||'')));
    payload.append('present_country_type',type);
    payload.append('present_country',presentCountry);
    payload.append('present_district',type==='Sri Lanka'?data.get('present_district'):'');
    payload.append('submission_token',submissionToken);
    payload.append('website',String(data.get('website')||''));
    payload.append('horoscope',horoscope,horoscope.name);
    payload.append('photo',photo,photo.name);
    const response=await fetch('/api/submit',{method:'POST',body:payload,headers:{'Accept':'application/json'}});
    const result=await response.json().catch(()=>({}));
    if(!response.ok) throw new Error(result.message || 'Unable to submit your application. Please try again.');
    const applicationNumber=result.application_number || 'Received';
    const whatsappLines=[
      'VAVUNIYA MATRIMONY - NEW APPLICATION',
      `Application No: ${applicationNumber}`,
      `Name: ${submittedValues.full_name}`,
      `Applicant Phone: ${submittedValues.phone_number}`,
      `Gender: ${submittedValues.gender}`,
      `Marital Status: ${submittedValues.marital_status}`,
      `Date of Birth: ${submittedValues.date_of_birth}`,
      `Birth Time: ${submittedValues.birth_time}`,
      `Caste: ${submittedValues.caste}`,
      `Religion: ${submittedValues.religion}`,
      `Rasi: ${submittedValues.rasi}`,
      `Nakshatra: ${submittedValues.nakshatra}`,
      `Education: ${submittedValues.education}`,
      `Occupation: ${submittedValues.occupation}`,
      `Height / Weight: ${submittedValues.height} / ${submittedValues.weight}`,
      `Birth Place / Country: ${submittedValues.birth_place} / ${submittedValues.birth_country}`,
      `Present Country / District: ${submittedValues.present_country} / ${submittedValues.present_district}`,
      `Present Address: ${submittedValues.present_address}`,
      `Father's Name: ${submittedValues.gandharvan_name}`,
      `Mother's Name: ${submittedValues.mother_name}`,
      `Family Information: ${submittedValues.family_information}`,
      `Siblings: ${submittedValues.siblings_information}`,
      `Expectation: ${submittedValues.general_requirement}`,
      `Requirement Details: ${submittedValues.requirement_details}`,
      `Photo in Google Drive: ${result.photo_url || 'See Google Sheet'}`,
      `Horoscope in Google Drive: ${result.horoscope_url || 'See Google Sheet'}`
    ];
    // WhatsApp Click-to-Chat: no API or automatic sending. The user opens WhatsApp and presses Send.
    const whatsappUrl='https://wa.me/94757039823?text='+encodeURIComponent(whatsappLines.join('\n'));
    const whatsappLink=byId('whatsappNotify');
    whatsappLink.href=whatsappUrl;
    whatsappLink.classList.remove('hidden');
    byId('whatsappHelp').classList.remove('hidden');
    form.reset();currentSubmissionToken=crypto.randomUUID();updatePresentCountry();
    byId('horoscopeName').textContent='No file selected';byId('photoName').textContent='No file selected';byId('photoPreview').classList.add('hidden');
    setMessage(`Your application has been saved to Google Sheets and Google Drive. Application Number: ${applicationNumber}. Please press the WhatsApp button below to send the details. / உங்கள் விண்ணப்பம் Google Sheets மற்றும் Google Drive-ல் சேமிக்கப்பட்டுள்ளது. கீழே உள்ள WhatsApp பொத்தானை அழுத்தி அனுப்பவும்.`, 'success');
  }catch(error){setMessage(error.message || 'Network error. Please check your internet connection and try again. / இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.');}
  finally{button.disabled=false;button.querySelector('.spinner').classList.add('hidden');button.querySelector('.button-label').textContent='Submit Application / விண்ணப்பத்தைச் சமர்ப்பிக்கவும்';}
});
