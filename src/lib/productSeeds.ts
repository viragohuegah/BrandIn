import { Product, ProductVariant, ShopCategory } from '../types';

interface SeedProduct {
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  isBestSeller?: boolean;
  tags: string[];
  variants?: ProductVariant[];
}

export const PRODUCT_SEEDS: Record<ShopCategory, SeedProduct[]> = {
  'Coffee Shop': [
    {
      name: 'Signature Sea Salt Latte',
      price: 28000,
      description: 'Espresso double-shot premium dengan susu segar, sirup karamel gurih, dan limpahan krim sea salt lembut di atasnya.',
      imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Kopi', 'Signature', 'Dingin'],
      variants: [
        { id: 'v1', name: 'Reguler (Ice)', price: 28000 },
        { id: 'v2', name: 'Large (Ice)', price: 34000 }
      ]
    },
    {
      name: 'Classic Cappuccino',
      price: 25000,
      description: 'Perpaduan seimbang Espresso espresso blend Arabika-Robusta dengan foam susu premium yang tebal dan bubuk cokelat.',
      imageUrl: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=600&q=80',
      tags: ['Kopi', 'Klasik', 'Panas'],
      variants: [
        { id: 'v1', name: 'Panas', price: 25000 },
        { id: 'v2', name: 'Dingin', price: 27000 }
      ]
    },
    {
      name: 'Ceremonial Uji Matcha Latte',
      price: 32000,
      description: 'Matcha murni impor dari Uji, Kyoto, diseduh secara tradisional lalu dipadukan dengan fresh milk dan sedikit pemanis alami.',
      imageUrl: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Non-Kopi', 'Matcha', 'Premium'],
      variants: [
        { id: 'v1', name: 'Oatmilk Version', price: 40000 },
        { id: 'v2', name: 'Fresh Milk Version', price: 32000 }
      ]
    },
    {
      name: 'Triple Chocolate Croissant',
      price: 24000,
      description: 'Croissant mentega berlapis ala Prancis dengan isian cokelat batang hitam, disajikan hangat dengan taburan kakao bubuk.',
      imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80',
      tags: ['Pastry', 'Camilan', 'Manis']
    },
    {
      name: 'Cold Brew Peach Tea',
      price: 22000,
      description: 'Teh hitam premium yang diseduh dingin selama 12 jam, dipadukan dengan sari buah persik segar dan daun mint.',
      imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
      tags: ['Teh', 'Segar', 'Dingin']
    }
  ],
  'Food & Beverage': [
    {
      name: 'Nasi Pecel Ayam Suwir Kemangi',
      price: 35000,
      description: 'Nasi hangat disajikan dengan ayam suwir bumbu ungkep gurih, sayuran rebus segar, kemangi harum, dan disiram bumbu pecel premium.',
      imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Nasi', 'Nusantara', 'Pedas'],
      variants: [
        { id: 'v1', name: 'Pedas Sedang', price: 35000 },
        { id: 'v2', name: 'Pedas Gila', price: 35000 }
      ]
    },
    {
      name: 'Premium Beef Wagyu Bowl',
      price: 58000,
      description: 'Irisan daging wagyu pilihan ditumis dengan saus yakiniku khas Jepang di atas semangkuk nasi pulen dan telur onsen soft-boiled.',
      imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Daging', 'Ricebowl', 'Jepang']
    },
    {
      name: 'Spicy Shoyu Ramen',
      price: 45000,
      description: 'Ramen kenyal buatan sendiri disajikan dengan kuah kaldu ayam pekat rasa shoyu, irisan dada ayam panggang, rumput laut, dan telur.',
      imageUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80',
      tags: ['Ramen', 'Mie', 'Pedas']
    },
    {
      name: 'Smoked Beef Cheese Burger',
      price: 39000,
      description: 'Roti bun lembut bertabur wijen dengan daging sapi panggang juicy, keju cheddar meleleh, selada segar, dan saus BBQ premium.',
      imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
      tags: ['Burger', 'Spesial', 'Keju']
    },
    {
      name: 'Crispy Truffle Fries',
      price: 25000,
      description: 'Kentang goreng renyah bumbu bawang putih khas yang disiram minyak truffle premium beraroma harum dan taburan parsley.',
      imageUrl: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=600&q=80',
      tags: ['Sampingan', 'Goreng', 'Truffle']
    }
  ],
  'Fashion': [
    {
      name: 'Over-sized Linen Shirt',
      price: 185000,
      description: 'Kemeja potongan over-sized bertekstur linen premium. Sangat sejuk dipakai seharian, cocok untuk tampilan santai namun tetap elegan.',
      imageUrl: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Atasan', 'Linen', 'Kasual'],
      variants: [
        { id: 'v1', name: 'Broken White (M)', price: 185000 },
        { id: 'v2', name: 'Olive Green (L)', price: 185000 },
        { id: 'v3', name: 'Sandy Beige (XL)', price: 195000 }
      ]
    },
    {
      name: 'High-waist Pleated Trousers',
      price: 210000,
      description: 'Celana panjang potongan high-waist berlipit dengan bahan semi-wool jatuh yang elegan. Dilengkapi ban pinggang elastis di belakang.',
      imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=80',
      tags: ['Bawahan', 'Formal', 'Premium']
    },
    {
      name: 'Vintage Knit Cardigan',
      price: 195000,
      description: 'Kardigan rajut tebal dengan rajutan bertekstur retro klasik dan kancing kayu premium yang manis. Hangat dan lembut di kulit.',
      imageUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Rajut', 'Vintage', 'Atasan']
    },
    {
      name: 'Minimalist Tote Bag Canvas',
      price: 95000,
      description: 'Tas jinjing kanvas katun tebal dengan kompartemen laptop 14 inci dan saku botol air bagian dalam. Dilengkapi ritsleting YKK kokoh.',
      imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80',
      tags: ['Aksesoris', 'Kanvas', 'Daily']
    },
    {
      name: 'Unisex Daily Sneakers',
      price: 349000,
      description: 'Sepatu kets bergaya klasik retro dengan sol karet anti slip empuk, dirancang demi kenyamanan mobilitas harian Anda.',
      imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80',
      tags: ['Sepatu', 'Unisex', 'Olahraga']
    }
  ],
  'Beauty': [
    {
      name: 'Hydrating Glow Serum',
      price: 135000,
      description: 'Serum pelembap intensif dengan kandungan 5% Niacinamide dan Ekstrak Centella Asiatica untuk kulit sehat, kenyal, dan bercahaya.',
      imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Serum', 'Skincare', 'Glow'],
      variants: [
        { id: 'v1', name: 'Travel Size 15ml', price: 79000 },
        { id: 'v2', name: 'Full Size 40ml', price: 135000 }
      ]
    },
    {
      name: 'Creamy Velvet Lip Tint',
      price: 85000,
      description: 'Pewarna bibir bertekstur beludru lembut yang melembapkan, tidak lengket, memberikan warna segar natural sepanjang hari.',
      imageUrl: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=80',
      tags: ['Lipstick', 'Makeup', 'Daily'],
      variants: [
        { id: 'v1', name: '01 Rose Wood', price: 85000 },
        { id: 'v2', name: '02 Peach Puff', price: 85000 }
      ]
    },
    {
      name: 'Santal & Tea Eau de Parfum',
      price: 245000,
      description: 'Wewangian signature beraroma teh hitam premium menenangkan yang dipadukan dengan kehangatan kayu cendana murni.',
      imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Parfum', 'Unisex', 'Wangi']
    },
    {
      name: 'Ph-Balanced Gentle Cleanser',
      price: 95000,
      description: 'Sabun pembersih wajah formula busa lembut bebas SLS yang ramah skin barrier, membersihkan kotoran secara maksimal.',
      imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
      tags: ['Cleanser', 'Skincare', 'Sensitif']
    },
    {
      name: 'Moisty Matcha Mask',
      price: 70000,
      description: 'Masker bilas teh hijau bertekstur clay lembut untuk mendetoksifikasi pori-pori kulit sekaligus meredakan kemerahan jerawat.',
      imageUrl: 'https://images.unsplash.com/photo-1567894192231-d22d9c13491a?auto=format&fit=crop&w=600&q=80',
      tags: ['Masker', 'Detox', 'Kulit']
    }
  ],
  'Bakery': [
    {
      name: 'Artisan Sourdough Loaf',
      price: 42000,
      description: 'Roti fermentasi ragi alami buatan tangan sendiri dengan kulit luar yang renyah gosong keemasan dan bagian dalam lembut berpori.',
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Roti', 'Sehat', 'Artisan']
    },
    {
      name: 'Buttery Cranberry Scone',
      price: 18000,
      description: 'Kue scone mentega klasik khas Inggris dengan buah cranberry kering manis asam, disajikan harum bersama mentega krim segar.',
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
      tags: ['Camilan', 'Mentega', 'Eropa']
    },
    {
      name: 'Premium New York Cheesecake',
      price: 360000,
      description: 'Kue keju panggang ala New York yang sangat lembut padat, dengan alas remahan biskuit mentega gurih dan topping buah ceri segar.',
      imageUrl: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Kue', 'Keju', 'Pesta'],
      variants: [
        { id: 'v1', name: 'Slice', price: 45000 },
        { id: 'v2', name: 'Whole Cake 18cm', price: 360000 }
      ]
    },
    {
      name: 'Salted Butter Cinnamon Roll',
      price: 22000,
      description: 'Gulungan roti beraroma kayu manis pedas manis dibalut salted butter premium cair dan lapisan gula glaze vanilla meleleh.',
      imageUrl: 'https://images.unsplash.com/photo-1509441225191-4dfebdc77b5d?auto=format&fit=crop&w=600&q=80',
      tags: ['Manis', 'Roti', 'Cinnamon']
    },
    {
      name: 'Fudge Dark Chocolate Brownie',
      price: 75000,
      description: 'Brownis panggang cokelat hitam bertekstur basah pekat fudgy dengan taburan chocolate chip berlimpah dan sea salt flake.',
      imageUrl: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?auto=format&fit=crop&w=600&q=80',
      tags: ['Brownis', 'Cokelat', 'Manis']
    }
  ],
  'Floral': [
    {
      name: 'Sweet Love Rose Bouquet',
      price: 275000,
      description: 'Buket bunga mawar merah muda (pink) segar premium pilihan, dibalut kertas tisu Korea dan pita satin merah muda cantik.',
      imageUrl: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Mawar', 'Buket', 'Segar'],
      variants: [
        { id: 'v1', name: 'Medium (10 Mawar)', price: 275000 },
        { id: 'v2', name: 'Large (20 Mawar)', price: 475000 }
      ]
    },
    {
      name: 'Aroma Eucalyptus & Cotton Bunch',
      price: 135000,
      description: 'Rangkaian daun Eucalyptus kering harum menenangkan dipadukan dengan tangkai kapas alami. Tahan abadi ditaruh di vas.',
      imageUrl: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=600&q=80',
      tags: ['Kering', 'Estetik', 'Vas']
    },
    {
      name: 'White Premium Lily Vase',
      price: 320000,
      description: 'Bunga Lili putih murni beraroma wangi anggun yang ditata elegan langsung di dalam vas kaca transparant tebal.',
      imageUrl: 'https://images.unsplash.com/photo-1561181286-d3efa7d55106?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Lily', 'Segar', 'Vas']
    },
    {
      name: 'Rustic Wildflowers Bouquet',
      price: 185000,
      description: 'Buket bunga liar warna-warni bernuansa pedesaan rustic, dipadukan serasi dengan dedaunan hijau alami dan tali rami.',
      imageUrl: 'https://images.unsplash.com/photo-1508784932214-7221b6bfb1de?auto=format&fit=crop&w=600&q=80',
      tags: ['Buket', 'Liar', 'Rustic']
    },
    {
      name: 'Mini Succulent Potted Set',
      price: 85000,
      description: 'Set berisi 3 tanaman sukulen mini lucu di dalam pot tanah liat lukis manual. Sangat mudah dirawat, pas menghias meja kerja.',
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
      tags: ['Tanaman', 'Meja', 'Pot']
    }
  ],
  'Accessories': [
    {
      name: 'Aesthetic Gold-plated Chain',
      price: 125000,
      description: 'Kalung rantai minimalis berlapis emas 18k antipudar berkarat, bersertifikat aman tidak menimbulkan gatal/alergi pada kulit.',
      imageUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Kalung', 'Emas', 'Antikarat']
    },
    {
      name: 'Silver Hoop Earrings Set',
      price: 75000,
      description: 'Set anting simpai perak minimalis yang berisi 3 ukuran berbeda, cocok untuk gaya modis layering anting Anda sehari-hari.',
      imageUrl: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80',
      tags: ['Anting', 'Perak', 'Set']
    },
    {
      name: 'Polaroid Sunglasses Classic',
      price: 165000,
      description: 'Kacamata hitam dengan lensa polarisasi UV400 untuk perlindungan mata penuh dari sinar matahari terik, didesain modern.',
      imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Kacamata', 'Gaya', 'Retro']
    },
    {
      name: 'Handwoven Bead Bracelet',
      price: 45000,
      description: 'Gelang rajutan tangan dari manik-manik kaca Jepang berkualitas, hadir dengan skema kombinasi warna alam pastel estetik.',
      imageUrl: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=600&q=80',
      tags: ['Gelang', 'Manik', 'Tangan']
    },
    {
      name: 'Classic Leather Watch Strap',
      price: 195000,
      description: 'Strap jam tangan kulit sapi asli berdesain retro klasik yang dijahit tangan menggunakan benang lilin tebal bernuansa vintage.',
      imageUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80',
      tags: ['Strap', 'Kulit', 'Jam']
    }
  ],
  'Electronics': [
    {
      name: 'Wireless Aesthetic Earbuds',
      price: 349000,
      description: 'Earbud nirkabel suara stereo jernih dengan kontrol sentuh cerdas, masa pakai baterai 24 jam dengan casing warna pastel.',
      imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Audio', 'Nirkabel', 'Musik']
    },
    {
      name: 'Minimal Mechanical Keyboard',
      price: 749000,
      description: 'Keyboard mekanikal layout 75% nirkabel dengan switch cokelat senyap empuk cocok mengetik kerja, dilengkapi lampu LED hangat.',
      imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Keyboard', 'Kerja', 'Nirkabel']
    },
    {
      name: 'Portable Bluetooth Speaker',
      price: 295000,
      description: 'Speaker bluetooth mini tahan air IPX7 dengan suara bass bergetar kencang, ideal menemani aktivitas luar ruangan santai.',
      imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80',
      tags: ['Speaker', 'Musik', 'Portabel']
    },
    {
      name: 'Ergonomic Vertical Mouse',
      price: 185000,
      description: 'Mouse vertikal nirkabel yang didesain mengikuti sudut alami tangan untuk mencegah pegal kram saat bekerja lama.',
      imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80',
      tags: ['Aksesoris', 'Mouse', 'Kerja']
    },
    {
      name: 'Adjustable Metal Desk Lamp',
      price: 155000,
      description: 'Lampu belajar besi minimalis serbaguna bergaya arsitek klasik dengan lengan fleksibel yang dapat diatur sesuka hati.',
      imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
      tags: ['Lampu', 'Meja', 'Dekorasi']
    }
  ],
  'Thrift Store': [
    {
      name: 'Vintage American Bomber Jacket',
      price: 175000,
      description: 'Jaket bomber vintage eksklusif tahun 90-an dengan bahan nilon tebal berkerah rajut tebal. Kondisi prima bersih dicuci rapi.',
      imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Jaket', 'Vintage', 'Hanya Satu']
    },
    {
      name: 'Retro Corduroy Pants Loose',
      price: 135000,
      description: 'Celana panjang bahan korduroi tekstur garis tebal bergaya retro longgar vintage. Warnanya cokelat kayu estetik.',
      imageUrl: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80',
      tags: ['Celana', 'Retro', 'Korduroi']
    },
    {
      name: 'Oversized Flannel Shirt Plaid',
      price: 95000,
      description: 'Kemeja flanel tebal wol bermotif kotak-kotak klasik dalam kombinasi warna bumi. Sangat bagus untuk luaran jaket kaos polos.',
      imageUrl: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Flanel', 'Atasan', 'Kasual']
    },
    {
      name: 'Retro Varsity Sweater',
      price: 145000,
      description: 'Sweater rajut bergaya olahraga universitas retro dengan kerah V-neck bergaris putih bersih, empuk lembut nyaman dipakai hangat.',
      imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80',
      tags: ['Sweater', 'Retro', 'Rajut']
    },
    {
      name: 'Classic Denim Trucker Jacket',
      price: 185000,
      description: 'Jaket jeans trucker bermerek klasik retro berbahan denim kaku tebal, memberikan karakter gagah maskulin maskulin.',
      imageUrl: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=600&q=80',
      tags: ['Jeans', 'Jaket', 'Denim']
    }
  ],
  'Mixed Store': [
    {
      name: 'Artisan Scented Soy Candle',
      price: 65000,
      description: 'Lilin aromaterapi dari minyak kedelai alami dengan wangi Lavender menenangkan, dikemas di toples kaca amber minimalis.',
      imageUrl: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Lilin', 'Scented', 'Home'],
      variants: [
        { id: 'v1', name: 'Lavender & Sage', price: 65000 },
        { id: 'v2', name: 'Sandalwood & Tea', price: 65000 }
      ]
    },
    {
      name: 'Nordic Ceramic Coffee Mug',
      price: 85000,
      description: 'Cangkir keramik handmade bintik pasir estetik bergaya minimalis Nordik, aman digunakan dalam microwave.',
      imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=600&q=80',
      tags: ['Mug', 'Keramik', 'Dapur']
    },
    {
      name: 'Handwoven Macrame Wall Hanging',
      price: 120000,
      description: 'Hiasan dinding macrame anyaman tali katun alami bermotif bohemian bernuansa hangat untuk mempercantik dekorasi ruangan kamar.',
      imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80',
      isBestSeller: true,
      tags: ['Macrame', 'Dekorasi', 'Boho']
    },
    {
      name: 'Reusable Insulated Tumbler',
      price: 145000,
      description: 'Tumbler stainless steel dinding ganda vakum kedap udara penahan suhu panas 12 jam/dingin 24 jam dengan straw terintegrasi.',
      imageUrl: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=600&q=80',
      tags: ['Tumbler', 'Premium', 'Botol']
    },
    {
      name: 'Natural Reed Diffuser Set',
      price: 95000,
      description: 'Pewangi botol estetik berserat rotan penyebar aroma buah pir matang segar dan bunga freesia putih yang menawan konsisten.',
      imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
      tags: ['Diffuser', 'Wewangian', 'Rumah']
    }
  ]
};

// Return a safe copy of default files if some categories are not mapped, otherwise fallback to mixed store
export function getProductSeedsByCategory(category: ShopCategory): SeedProduct[] {
  const list = PRODUCT_SEEDS[category] || PRODUCT_SEEDS['Mixed Store'];
  return list && list.length > 0 ? list : PRODUCT_SEEDS['Mixed Store'];
}
