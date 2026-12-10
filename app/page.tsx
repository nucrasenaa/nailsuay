'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import productsData from '@/lib/products.json';
import { categories, formatPrice, type Product } from '@/lib/products';
import { company, phoneHref } from '@/lib/site';

const products = productsData as Product[];

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.7" cy="10.7" r="6.8" /><path d="m16 16 5 5" /></svg>;
}

function ArrowIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15M13 5l7 7-7 7" /></svg>;
}

function PhoneIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7.3 4.5 9.5 4c.6-.1 1.2.2 1.4.8l1.1 3c.2.5 0 1.1-.4 1.4l-1.6 1.2c1 2.1 2.7 3.8 4.8 4.8l1.2-1.6c.3-.4.9-.6 1.4-.4l3 1.1c.6.2.9.8.8 1.4l-.5 2.2c-.2 1-1.1 1.7-2.1 1.7C11.4 19.6 4.4 12.6 4.4 4.9c0-1 .7-1.9 1.7-2.1Z" /></svg>;
}

function CloseIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19" /></svg>;
}

function ProductCard({ product, onOpen }: { product: Product; onOpen: (product: Product) => void }) {
  return (
    <button className="product-card" type="button" onClick={() => onOpen(product)} aria-label={`ดูรายละเอียด ${product.name}`}>
      <span className="product-image"><Image src={product.image} alt="" width={800} height={800} sizes="(max-width: 640px) 50vw, (max-width: 980px) 33vw, 25vw" /></span>
      <span className="product-copy">
        <span className="product-meta"><span>{product.category}</span><span>{product.color}</span></span>
        <span className="product-name">{product.name}</span>
        <span className="product-footer"><span>สอบถามรายละเอียด</span><strong>{formatPrice(product.price)}</strong></span>
      </span>
    </button>
  );
}

function ProductDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  useEffect(() => {
    if (!product) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="product-dialog" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title" aria-describedby="product-dialog-description">
        <button className="dialog-close" type="button" onClick={onClose} aria-label="ปิดรายละเอียดสินค้า"><CloseIcon /></button>
        <div className="dialog-scroll">
          <div className="dialog-image"><Image src={product.image} alt={product.name} width={1000} height={1000} sizes="(max-width: 640px) 100vw, 50vw" /></div>
          <div className="dialog-copy">
            <h2 id="product-dialog-title">{product.name}</h2>
            <strong className="dialog-price">{formatPrice(product.price)}</strong>
            <dl className="detail-list">
              <div><dt>หมวดหมู่</dt><dd>{product.category}</dd></div>
              <div><dt>สี / แบบ</dt><dd>{product.color}</dd></div>
              <div><dt>รหัสรายการ</dt><dd>{product.id.replace(/^(RAKADEE|CENTRAL)-/, '')}</dd></div>
            </dl>
            <p className="dialog-note" id="product-dialog-description">สินค้าจริงจากรายการออนไลน์ ราคาหน้าร้านอาจเปลี่ยนตามสีและสต็อก กรุณาโทรสอบถามก่อนสั่ง</p>
            <a className="button button-primary" href={phoneHref}><PhoneIcon /> โทรถามรายการนี้</a>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]>('ทั้งหมด');
  const [query, setQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showAll, setShowAll] = useState(false);
  const featuredProduct = products.find((product) => product.category === 'สีทาเล็บและเจล') ?? products[0];

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const inCategory = activeCategory === 'ทั้งหมด' || product.category === activeCategory;
      const inQuery = !normalizedQuery || [product.name, product.category, product.color].join(' ').toLowerCase().includes(normalizedQuery);
      return inCategory && inQuery;
    });
  }, [activeCategory, query]);

  const visibleProducts = showAll || query || activeCategory !== 'ทั้งหมด' ? filteredProducts : filteredProducts.slice(0, 12);

  const openProduct = (product: Product) => {
    setSelectedProduct(product);
    window.history.replaceState(null, '', `#product-${product.id}`);
  };

  const closeProduct = () => {
    setSelectedProduct(null);
    window.history.replaceState(null, '', '#catalogue');
  };

  return (
    <>
      <header className="site-header container">
        <a className="wordmark" href="#top" aria-label="NAILSUAY กลับหน้าแรก"><span className="wordmark-mark">NS</span><span>Nailsuay</span></a>
        <nav className="main-nav" aria-label="เมนูหลัก">
          <a href="#range">เลือกชุด</a>
          <a href="#catalogue">แคตตาล็อก</a>
          <a href="#contact">ติดต่อร้าน</a>
        </nav>
        <a className="nav-call" href={phoneHref}>โทรถามร้าน</a>
      </header>

      <main>
        <section className="hero container" id="top">
          <div className="hero-copy">
            <p className="hero-location">เล็บสวย · พิจิตร</p>
            <h1>ทำเล็บให้เป็นสีของคุณ</h1>
            <p className="hero-lead">สีเจล เล็บปลอม และอุปกรณ์ทำเล็บ ราคาสบายสำหรับทุกโต๊ะทำเล็บ</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#catalogue">ดูสินค้า <ArrowIcon /></a>
              <a className="text-link" href={phoneHref}><PhoneIcon /> {company.phoneDisplay}</a>
            </div>
            <div className="hero-facts" aria-label="หมวดสินค้าเด่น">
              <span><b>01</b> สีเจล</span><span><b>02</b> เล็บปลอม</span><span><b>03</b> เครื่องมือ</span>
            </div>
          </div>
          <div className="hero-media" data-slot="hero">
            <Image src="/images/nailsuay-hero.webp" alt="ช่างทำเล็บกำลังทำงานที่โต๊ะอุปกรณ์ทำเล็บ" fill priority sizes="(max-width: 800px) 100vw, 58vw" />
            <div className="hero-note"><strong>โต๊ะเริ่มต้น</strong><span>เจอของที่ใช่ แล้วโทรถามได้เลย</span></div>
          </div>
        </section>

        <section className="fact-section container" aria-labelledby="fact-heading">
          <div className="section-lead"><h2 id="fact-heading">หยิบของที่ใช้จริงบนโต๊ะ</h2><p>แยกหมวดไว้ให้เลือกง่าย เริ่มจากชิ้นเล็กหรือจัดชุดใหม่ได้เลย</p></div>
          <div className="fact-list">
            <div className="fact-row"><span className="fact-number">01</span><div><h3>สีเจลและสีทาเล็บ</h3><p>โทนใส แคทอาย และสีสนุกสำหรับเปลี่ยนลุค</p></div><a href="#catalogue" onClick={() => setActiveCategory('สีทาเล็บและเจล')} aria-label="ดูสีเจลและสีทาเล็บ"><ArrowIcon /></a></div>
            <div className="fact-row"><span className="fact-number">02</span><div><h3>เล็บปลอมและทิป</h3><p>ทรงสั้น ทรงยาว และชุดพร้อมใช้สำหรับทำเอง</p></div><a href="#catalogue" onClick={() => setActiveCategory('เล็บปลอมและทิป')} aria-label="ดูเล็บปลอมและทิป"><ArrowIcon /></a></div>
            <div className="fact-row"><span className="fact-number">03</span><div><h3>เครื่องมือทำเล็บ</h3><p>เครื่องอบ พุชเชอร์ พู่กัน และของตกแต่งจุกจิก</p></div><a href="#catalogue" onClick={() => setActiveCategory('เครื่องมือและอุปกรณ์')} aria-label="ดูเครื่องมือทำเล็บ"><ArrowIcon /></a></div>
          </div>
        </section>

        <section className="range-section" id="range" aria-labelledby="range-heading">
          <div className="container range-layout">
            <div className="section-lead"><h2 id="range-heading">เลือกชุดตามจังหวะของคุณ</h2><p>ทำเองที่บ้าน เปิดโต๊ะใหม่ หรือเติมของชิ้นโปรด</p></div>
            <div className="range-rail">
              {categories.slice(1).map((category, index) => {
                const count = products.filter((product) => product.category === category).length;
                return <button key={category} type="button" className="range-item" onClick={() => { setActiveCategory(category); setShowAll(true); document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' }); }}><span className="range-index">0{index + 1}</span><strong>{category}</strong><span>{count} รายการ <ArrowIcon /></span></button>;
              })}
            </div>
          </div>
        </section>

        <section className="catalogue-section container" id="catalogue" aria-labelledby="catalogue-heading">
          <div className="catalogue-head">
            <div className="section-lead"><h2 id="catalogue-heading">ดูรายการที่มีในร้าน</h2><p>{filteredProducts.length} รายการในแคตตาล็อกออนไลน์</p></div>
            <label className="search-field"><span className="visually-hidden">ค้นหาสินค้า</span><SearchIcon /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ค้นหาสีเจล เล็บปลอม หรืออุปกรณ์" /></label>
          </div>
          <div className="category-tabs" role="tablist" aria-label="กรองตามหมวดสินค้า">
            {categories.map((category) => <button key={category} type="button" role="tab" aria-selected={activeCategory === category} className={activeCategory === category ? 'is-active' : ''} onClick={() => { setActiveCategory(category); setShowAll(category !== 'ทั้งหมด'); }}>{category}</button>)}
          </div>
          {visibleProducts.length > 0 ? <div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} onOpen={openProduct} />)}</div> : <div className="empty-state"><h3>ยังไม่เจอรายการนี้</h3><p>ลองใช้คำค้นอื่น หรือกลับไปดูสินค้าทั้งหมด</p><button className="button button-secondary" type="button" onClick={() => { setQuery(''); setActiveCategory('ทั้งหมด'); }}>ดูทั้งหมด</button></div>}
          {!showAll && !query && activeCategory === 'ทั้งหมด' && filteredProducts.length > visibleProducts.length && <button className="more-button" type="button" onClick={() => setShowAll(true)}>ดูทั้ง {filteredProducts.length} รายการ <ArrowIcon /></button>}
        </section>

        <section className="starter-section container" aria-labelledby="starter-heading">
          <div className="starter-image"><Image src={featuredProduct.image} alt={featuredProduct.name} width={1000} height={1000} sizes="(max-width: 800px) 100vw, 42vw" /></div>
          <div className="starter-copy"><h2 id="starter-heading">สีแรกบนโต๊ะของคุณ</h2><p>เลือกสีที่ชอบก่อน แล้วค่อยเติมเครื่องมือให้ครบตามวิธีที่ทำ</p><button className="button button-primary" type="button" onClick={() => openProduct(featuredProduct)}>ดูรายละเอียด <ArrowIcon /></button></div>
        </section>

        <section className="contact-section container" id="contact" aria-labelledby="contact-heading">
          <div className="contact-main"><h2 id="contact-heading">อยากได้สีไหน โทรมาคุยกัน</h2><p>สอบถามสี รุ่น และสต็อกล่าสุดกับบริษัท เล็บสวยได้โดยตรง</p><a className="contact-phone" href={phoneHref}><PhoneIcon /> {company.phoneDisplay}</a></div>
          <div className="contact-details"><p>{company.thaiName}</p><p>{company.address}</p><a href={`mailto:${company.email}`}>{company.email}</a></div>
        </section>
      </main>

      <footer className="site-footer container"><a className="wordmark" href="#top"><span className="wordmark-mark">NS</span><span>Nailsuay</span></a><p>{company.englishName} · Nail supplies from Phichit</p><a href="#top">กลับด้านบน</a></footer>

      <ProductDialog product={selectedProduct} onClose={closeProduct} />
    </>
  );
}
