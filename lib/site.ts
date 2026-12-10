export const company = {
  thaiName: 'บริษัท เล็บสวย จำกัด',
  englishName: 'NAILSUAY Co., Ltd.',
  phone: '0984029493',
  phoneDisplay: '098-402-9493',
  email: 'Nailsuay@hotmail.com',
  address: '198/2 หมู่ 3 ตำบลเขาเจ็ดลูก อำเภอทับคล้อ จังหวัดพิจิตร',
};

export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://nailsuay.example',
  title: 'NAILSUAY | สีเจล เล็บปลอม และอุปกรณ์ทำเล็บ',
  description: 'แคตตาล็อกสีเจล เล็บปลอม เครื่องอบเล็บ และอุปกรณ์ทำเล็บราคาสบายของบริษัท เล็บสวย จำกัด',
};

export const phoneHref = `tel:${company.phone}`;
