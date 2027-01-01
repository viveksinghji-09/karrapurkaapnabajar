const SHOP_NAME = "Karrapur ka Apna Bajar 🛍️";
const SHOP_TAGLINE = "🧠 बनो स्मार्ट करो स्मार्ट 🏡 घर तक डिलीवरी, 12 घंटे के भीतर";
const WHATSAPP_NUMBER = "918989846150";
const DELIVERY_CHARGE = 30;
const FREE_DELIVERY_ABOVE = 499;
const MIN_ORDER = 99;
const UPI_ID = "8770160247@ybl";
const QR_IMAGE_URL = "https://i.ibb.co/QjQkbsvG/Account-QRCode-Union-Bank-Of-India-3042-LIGHT-THEME-2.jpg";
const PROMO_IMAGES = [{"img":"https://i.ibb.co/F40v9NsZ/file-0000000072f49211ac72bb6de32b9cfc.png","link":""},{"img":"https://i.ibb.co/7J1SWfk6/file-000000006aa892108068b18d9ffb8e59.png","link":""},{"img":"https://i.ibb.co/wFF9sYkR/file-000000001a2c8211bf5e4a3090e8fdd3.png","link":"https://chat.whatsapp.com/KRXYeBNYlrWCwXHdTfpxoG?s=cl&p=a&iam=2"}];
const RESELL_ON = true;
const RESELL_MAX = 15;
const DISTANCE_ON = true;
const PER_KM_RATE = 3;
const ROAD_FACTOR = 1.3;
const SHOP_LAT = 23.946437;
const SHOP_LNG = 78.865335;
const ADMIN_PASSWORD = "Vivek@2580369147";
const CATEGORIES = ["Electronics","Jewellery","Girls Fashion","Boys Fashion","Mobile Accessories","🎂 Bakery 🧁","Vegitable/सब्जीया","Slippers & Shoes","Kirana/किराना","Stationery/स्टेशनरी","Health & Personal Care"];
const CATEGORY_IMAGES = {"Mobile Accessories":"https://png.pngtree.com/png-clipart/20250106/original/pngtree-stylish-mobile-phone-with-headphones-tech-accessories-for-everyday-use-png-image_19792395.png","🎂 Bakery 🧁":"https://png.pngtree.com/png-clipart/20240313/original/pngtree-happy-birthday-cake-transparent-background-png-image_14578946.png","Vegitable/सब्जीया":"https://png.pngtree.com/png-clipart/20241129/original/pngtree-organic-vegetables-png-image_17417140.png","Kirana/किराना":"https://i.pinimg.com/736x/6c/a8/f0/6ca8f02f56d48f0daf38063da995e763.jpg","Stationery/स्टेशनरी":"https://png.pngtree.com/png-clipart/20250224/original/pngtree-assorted-colorful-stationery-png-image_20508688.png","Electronics":"https://static.vecteezy.com/system/resources/previews/026/797/983/non_2x/led-bulbs-transparent-png.png","Jewellery":"https://png.pngtree.com/png-clipart/20250415/original/pngtree-indian-gold-jewellery-set-png-image_20711595.png","Boys Fashion":"https://png.pngtree.com/png-clipart/20250308/original/pngtree-boys-fashion-essentials-must-have-clothing-pieces-png-image_20603528.png","Slippers & Shoes":"https://static.vecteezy.com/system/resources/thumbnails/035/241/889/small_2x/ai-generated-pair-of-slippers-isolated-on-transparent-background-free-png.png","All":"https://png.pngtree.com/png-vector/20261125/ourmid/pngtree-glossy-red-shopping-bag-with-gold-handles-3d-render-png-image_20375793.webp","Health & Personal Care":"https://png.pngtree.com/png-clipart/20221028/ourmid/pngtree-health-symbol-and-vectors-png-image_6400838.png","Girls Fashion":"https://png.pngtree.com/png-clipart/20250105/original/pngtree-young-woman-with-shopping-bags-for-retail-and-fashion-promotions-png-image_19905228.png"};
const P = t => t;
const PRODUCTS = [
 {
  "id": 25,
  "name": "LED Bulb 9W / बल्ब 1 Year Warrenty",
  "category": "Electronics",
  "price": 60,
  "unit": "1 pc",
  "image": "https://rudrabrothers.in/cdn/shop/files/Havells_9W_LED_Bulb_with_B22_Base_Warm_White_3000K.png?v=1753963862&width=1500",
  "inStock": true,
  "video": "https://www.instagram.com/reel/Dgk66c7TVDL/?cnvx=ejNuYzU1aHFlc2d1",
  "mrp": 75,
  "trend": "Popular"
 },
 {
  "id": 26,
  "name": "C - Type Charging Cable / केबल",
  "category": "Electronics",
  "price": 60,
  "unit": "1 pc",
  "image": "https://m.media-amazon.com/images/I/71bOG3dYSFL.jpg",
  "inStock": true
 },
 {
  "id": 30,
  "name": "4G Battery Charger",
  "category": "Electronics",
  "price": 70,
  "unit": "1 pc",
  "image": "https://i.ibb.co/2YWZYfc7/IMG-c32776b2-1251-488b-923c-c0d7482d3125-3.jpg",
  "inStock": true
 },
 {
  "id": 31,
  "name": "Crown LED TV 17 inch",
  "category": "Electronics",
  "price": 4200,
  "unit": "1",
  "image": "https://5.imimg.com/data5/SELLER/Default/2022/4/XV/GT/FZ/29094786/17-inch-hd-led-tv.jpg",
  "inStock": true,
  "images": [
   "https://5.imimg.com/data5/SELLER/Default/2022/4/XV/GT/FZ/29094786/17-inch-hd-led-tv.jpg",
   "https://5.imimg.com/data5/SELLER/Default/2025/1/480777259/KM/BC/WV/43166315/24inch-crown-smart-led-tv.jpeg"
  ]
 },
 {
  "id": 32,
  "name": "Nihar Shanti Amla",
  "category": "Kirana/किराना",
  "price": 20,
  "unit": "1 pc",
  "image": "https://myawse-commerceapp.s3.ap-south-1.amazonaws.com/DEVFOLDER/1795099681082-412c0b70-8d60-48ab-a294-95f374.jpg",
  "inStock": true
 },
 {
  "id": 33,
  "name": "Paramount ZARA-3 Blutooth Speaker",
  "category": "Electronics",
  "price": 380,
  "unit": "1 pc",
  "image": "https://rukmini1.flixcart.com/image/1500/1500/xif0q/speaker/home-audio-speaker/z/t/g/zara-3-bluetooth-speaker-with-torch-santosh-original-imagvwz6wdhbzze9.jpeg?q=70",
  "inStock": true
 },
 {
  "id": 34,
  "name": "Roxi l Blutooth Speaker",
  "category": "Electronics",
  "price": 350,
  "unit": "1 pc",
  "image": "https://rukmini1.flixcart.com/image/1500/1500/xif0q/speaker/soundbar/p/n/p/wodden-bluetooth-portable-speaker-qabila-original-imahmf8bv6kqhx6f.jpeg?q=70",
  "inStock": true
 },
 {
  "id": 35,
  "name": "MZ M412SP Blutooth Speaker",
  "category": "Electronics",
  "price": 280,
  "unit": "1 pc",
  "image": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRt-INIX1nfc9gKUoifqwSRkoemSjY6m5B0uPXi0lIt9Nt1cDPjSCZDbc6h&s=10",
  "inStock": true
 },
 {
  "id": 36,
  "name": "Cyomi Star Speaker",
  "category": "Electronics",
  "price": 250,
  "unit": "1 pc",
  "image": "https://m.media-amazon.com/images/I/61Cne6jA1mL._AC_UF1000,1000_QL80_.jpg",
  "inStock": true,
  "mrp": 300,
  "trend": "Top Rated"
 },
 {
  "id": 37,
  "name": "MZ Bike Blutooth Speaker",
  "category": "Electronics",
  "price": 450,
  "unit": "1 pc",
  "image": "https://m.media-amazon.com/images/I/71RCTNhi8gL.jpg",
  "inStock": true
 },
 {
  "id": 38,
  "name": "MZ M413SP",
  "category": "Electronics",
  "price": 320,
  "unit": "1 pc",
  "image": "https://m.media-amazon.com/images/I/61wtJszaHuL.jpg",
  "inStock": true,
  "mrp": 399,
  "trend": "Popular"
 },
 {
  "id": 39,
  "name": "Digital Multimeter",
  "category": "Electronics",
  "price": 350,
  "unit": "1 pc",
  "image": "https://m.media-amazon.com/images/I/71bmdkagOtL._AC_UF1000,1000_QL80_.jpg",
  "inStock": true,
  "mrp": 430,
  "trend": "Best Seller"
 },
 {
  "id": 40,
  "name": "HANDHELD MEGAPHONE",
  "category": "Electronics",
  "price": 550,
  "unit": "1 pc",
  "image": "https://m.media-amazon.com/images/I/61c2lTQwjUL._AC_UF894,1000_QL80_.jpg",
  "inStock": true
 },
 {
  "id": 41,
  "name": "A.P Laal Baam",
  "category": "Health & Personal Care",
  "price": 40,
  "unit": "12 gm",
  "image": "https://images.apollo247.in/pub/media/catalog/product/A/P/APS0038_1.jpg",
  "inStock": true
 },
 {
  "id": 42,
  "name": "Himalya Baby Powder",
  "category": "Health & Personal Care",
  "price": 50,
  "unit": "50gm",
  "image": "https://annachy-prod-assets.annachy.com/pims/products-v1/BC00038050G_2-image1_v1777883788050.webp",
  "inStock": true
 },
 {
  "id": 43,
  "name": "VpoRub Vicks",
  "category": "Health & Personal Care",
  "price": 60,
  "unit": "10ml",
  "image": "https://www.genmed.in/uploads/product/main/202412/5994_1_4593.png",
  "inStock": true
 },
 {
  "id": 44,
  "name": "BabyRub Vicks",
  "category": "Health & Personal Care",
  "price": 60,
  "unit": "10ml",
  "image": "https://m.media-amazon.com/images/I/51Btb2s4qBL.jpg",
  "inStock": true
 },
 {
  "id": 45,
  "name": "Wiskar Baggy Fit",
  "category": "Boys Fashion",
  "price": 500,
  "unit": "1pc",
  "image": "https://i.ibb.co/nqcRxFp5/IMG-20261210-WA0006.jpg",
  "inStock": true,
  "sizeType": "cloth",
  "sizes": [
   "S",
   "M",
   "L",
   "XL",
   "28",
   "30",
   "32",
   "34"
  ]
 },
 {
  "id": 46,
  "name": "👖 Jeans",
  "category": "Boys Fashion",
  "price": 500,
  "unit": "1pc",
  "image": "https://i.ibb.co/zWVtb1bN/IMG-20261210-WA0011.jpg",
  "inStock": true,
  "sizeType": "cloth",
  "sizes": [
   "S",
   "M",
   "L",
   "XL",
   "28",
   "30",
   "32",
   "34"
  ]
 },
 {
  "id": 47,
  "name": "Crocks",
  "category": "Slippers & Shoes",
  "price": 150,
  "unit": "1pc",
  "image": "https://images.meesho.com/images/products/1030788106/lr2sx_512.webp?width=512",
  "inStock": false,
  "sizeType": "shoe",
  "sizes": [
   "5",
   "6",
   "7",
   "11",
   "12"
  ]
 },
 {
  "id": 48,
  "name": "Men's Navy Check Shirt",
  "category": "Boys Fashion",
  "price": 250,
  "unit": "1pc",
  "image": "https://i.ibb.co/7xWNbgK6/file-00000000904882118002d76332fabb1f.png",
  "inStock": true,
  "sizeType": "cloth",
  "sizes": [
   "S",
   "M",
   "L",
   "XL"
  ]
 },
 {
  "id": 49,
  "name": "Men's Olive Green Stripe Shirt",
  "category": "Boys Fashion",
  "price": 250,
  "unit": "1pc",
  "image": "https://i.ibb.co/Pzjk2MM7/file-00000000c32c821182f2c2194991977d.png",
  "inStock": true,
  "sizeType": "cloth",
  "sizes": [
   "S",
   "M",
   "L",
   "XL"
  ]
 },
 {
  "id": 50,
  "name": "🥳 Party Bumb 💥",
  "category": "Stationery/स्टेशनरी",
  "price": 100,
  "unit": "2pc",
  "image": "https://i.ibb.co/Y7J6fw22/IMG-20261216-WA0003.jpg",
  "inStock": true
 },
 {
  "id": 51,
  "name": "Glass Bottle",
  "category": "Stationery/स्टेशनरी",
  "price": 80,
  "unit": "1pc",
  "image": "https://i.ibb.co/WNLssPym/IMG-20261216-WA0009.jpg",
  "inStock": true
 },
 {
  "id": 52,
  "name": "Remote Control Car",
  "category": "Electronics",
  "price": 300,
  "unit": "1pc",
  "image": "https://m.media-amazon.com/images/I/71MdGtz3SGL.jpg",
  "inStock": true
 },
 {
  "id": 53,
  "name": "Bottles",
  "category": "Stationery/स्टेशनरी",
  "price": 120,
  "unit": "4pc",
  "image": "https://i.ibb.co/xS3zgNxh/IMG-20261216-WA0004.jpg",
  "inStock": true
 },
 {
  "id": 54,
  "name": "Plastic Bottle",
  "category": "Stationery/स्टेशनरी",
  "price": 30,
  "unit": "1pc",
  "image": "https://i.ibb.co/NnsHJ6Jp/file-00000000cd2882119e56cbed8baef86d.png",
  "inStock": true
 },
 {
  "id": 55,
  "name": "Kids Alfabets ABCDE",
  "category": "Stationery/स्टेशनरी",
  "price": 100,
  "unit": "1pc",
  "image": "https://m.media-amazon.com/images/I/71UenKVcXLL.jpg",
  "inStock": true
 },
 {
  "id": 56,
  "name": "Pink Labubu Money Bank",
  "category": "Stationery/स्टेशनरी",
  "price": 250,
  "unit": "1pc",
  "image": "https://m.media-amazon.com/images/I/61hMWTk2UCL._AC_UF894,1000_QL80_.jpg",
  "inStock": true
 },
 {
  "id": 57,
  "name": "Dorimone Pencile Box",
  "category": "Stationery/स्टेशनरी",
  "price": 120,
  "unit": "1pc",
  "image": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDRXgw-MbSPzbs3MwsAbq3_G4qAEalTcE01PFuSsGeuHj9YI-AK24Yen9z&s=10",
  "inStock": true
 },
 {
  "id": 58,
  "name": "LCD DROWING PEN CASE",
  "category": "Electronics",
  "price": 180,
  "unit": "1pc",
  "image": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7wEGiPyvWkkkgNRE0VvdUqz9oSY4RMfLUExmapnvMIkA9pcpI2w5DV4DN&s=10",
  "inStock": true
 },
 {
  "id": 59,
  "name": "Cherry fruit Queen",
  "category": "Stationery/स्टेशनरी",
  "price": 30,
  "unit": "1pc",
  "image": "https://m.media-amazon.com/images/I/610wcE+RFWL.jpg",
  "inStock": true
 },
 {
  "id": 60,
  "name": "Kangan",
  "category": "Jewellery",
  "price": 80,
  "unit": "2 Unit 1Pc",
  "image": "https://i.ibb.co/gZ81kdMH/IMG-20261226-WA0012-2.jpg",
  "inStock": true
 },
 {
  "id": 61,
  "name": "Handmade Jewellery",
  "category": "Jewellery",
  "price": 75,
  "unit": "1pc",
  "image": "https://i.ibb.co/5WGqBZfH/IMG-20261226-WA0009-2.jpg",
  "inStock": true
 },
 {
  "id": 62,
  "name": "Handmade Kangan",
  "category": "Jewellery",
  "price": 90,
  "unit": "2 Unit 1pc",
  "image": "https://i.ibb.co/p6pXtZkX/IMG-20261226-WA0006-2.jpg",
  "inStock": true
 },
 {
  "id": 63,
  "name": "Handmade Haar",
  "category": "Jewellery",
  "price": 75,
  "unit": "1pc",
  "image": "https://i.ibb.co/NgktJ4n0/IMG-20261226-WA0008-2.jpg",
  "inStock": true
 },
 {
  "id": 64,
  "name": "Handmade Jewellery",
  "category": "Jewellery",
  "price": 70,
  "unit": "1pc",
  "image": "https://i.ibb.co/M57GbsqX/IMG-20261226-WA0011-2.jpg",
  "inStock": true
 },
 {
  "id": 65,
  "name": "Handmade Mala",
  "category": "Jewellery",
  "price": 75,
  "unit": "1pc",
  "image": "https://i.ibb.co/sd6G849k/IMG-20261226-WA0010-2.jpg",
  "inStock": true
 },
 {
  "id": 66,
  "name": "Serene Mock Zip 6001 | Ladies Corner",
  "category": "Girls Fashion",
  "price": 600,
  "unit": "1pc",
  "image": "https://www.ladiescorner.com.pk/cdn/shop/files/neckline-aur-fabric-close-up_65be28c5-bc98-46c4-aa51-5497ef4410d3.png?v=1797922198&width=1024",
  "inStock": true
 },
 {
  "id": 67,
  "name": "✨ Royal Elegance, Premium Quality! ✨ 💛 Brass High Gold Necklace Set",
  "category": "Jewellery",
  "price": 600,
  "unit": "1pc",
  "image": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAjwIJBX7ThbyYhv_kOsMcMK3M6-U-J2fL7A&s",
  "inStock": true
 },
 {
  "id": 68,
  "name": "Karigari House Presents Luxury Black",
  "category": "Girls Fashion",
  "price": 450,
  "unit": "1pc",
  "image": "https://i.ibb.co/MkJ8FCyr/IMG-20261228-WA0012-2.jpg",
  "inStock": true
 },
 {
  "id": 69,
  "name": "This is a yellow and white floral bridal",
  "category": "Jewellery",
  "price": 320,
  "unit": "Flowers",
  "image": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVG3cZj7h70wwcsXG9-srsjsAt30D1Jvq2ViiPfuh33uJz2UP_PnvjQug&s=10",
  "inStock": true
 },
 {
  "id": 70,
  "name": "OnePlus  Blutooth Wireless Z2 ANC",
  "category": "Mobile Accessories",
  "price": 350,
  "unit": "1pc",
  "image": "https://indiastarmobile.co.in/uploads/products/1790696845_z2.jpeg",
  "inStock": true,
  "mrp": 400,
  "images": [
   "https://indiastarmobile.co.in/uploads/products/1790696845_z2.jpeg",
   "https://cdn2.clevup.in/306565/SKU-7099_0-1788954327697.webp?format=webp"
  ],
  "trend": "New"
 },
 {
  "id": 71,
  "name": "Jhatka Matchin Charger",
  "category": "Electronics",
  "price": 280,
  "unit": "Black Colour",
  "image": "https://5.imimg.com/data5/ANDROID/Default/2025/5/509629759/AL/OE/GK/29007202/product-jpeg.jpg",
  "inStock": true,
  "mrp": 365,
  "images": [
   "https://5.imimg.com/data5/ANDROID/Default/2025/5/509629759/AL/OE/GK/29007202/product-jpeg.jpg",
   "https://i.ibb.co/CKwcNhpN/IMG-20261231-170044524-HDR.jpg",
   "https://i.ibb.co/bhJL83c/IMG-20261231-170154718.jpg"
  ]
 },
 {
  "id": 72,
  "name": "DTH Remote",
  "category": "Electronics",
  "price": 50,
  "unit": "1 Remote + 2 Battry",
  "image": "https://cdn2.clevup.in/16980/vev-dvb-remote-control-655-compatible-for-free-dis-1702018774224_SKU-0346_0.png?format=webp",
  "inStock": true,
  "trend": "New"
 },
 {
  "id": 73,
  "name": "3.7V 2000mAh Li-ion Lithium-Ion Rechargeable Battery",
  "category": "Electronics",
  "price": 60,
  "unit": "1 pc",
  "image": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNvSsyIaoqwcFHO6UlykVvQg6tCw4ZiEq-qop76QTBi7ApDLyqH3JJ4_g&s=10",
  "inStock": true,
  "mrp": 70,
  "trend": "Best Seller"
 },
 {
  "id": 74,
  "name": "35W Electric Soldering Iron",
  "category": "Electronics",
  "price": 100,
  "unit": "1 pc",
  "image": "https://m.media-amazon.com/images/I/31yDLyA34nL._AC_UF1000,1000_QL80_.jpg",
  "inStock": true,
  "mrp": 250,
  "trend": "Top Rated"
 }
];
