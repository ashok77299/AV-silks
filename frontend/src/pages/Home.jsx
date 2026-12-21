import { useEffect, useMemo, useState } from "react";
import HeroSection from "../components/home/HeroSection";
import CategorySection from "../components/home/CategorySection";
import SectionHeader from "../components/ui/SectionHeader";
import ProductCard from "../components/ProductCard";
import SearchAI from "../components/SearchAI";
import { useProducts } from "../context/ProductContext";
import { useLocale } from "../context/LocaleContext";
import { filterProductsByQuery } from "../services/searchMatching";
import "./Home.css";

function Home() {
  const { products } = useProducts();
  const { locale } = useLocale();
  const copy = {
    en:["Shop now","Featured Sarees","Explore our latest sarees.","View All Products","No matching sarees found","Try another colour, style or price.","Products are being prepared","Our latest sarees will appear here soon."],
    te:["ఇప్పుడే చూడండి","ప్రత్యేక చీరలు","మీకు నచ్చిన తాజా చీరలను వెంటనే చూడండి.","అన్ని ఉత్పత్తులు చూడండి","సరిపోలే చీరలు లేవు","మరో రంగు, రకం లేదా ధరతో వెతకండి.","చీరలు సిద్ధమవుతున్నాయి","కొత్త చీరలు త్వరలో ఇక్కడ కనిపిస్తాయి."],
    hi:["अभी देखें","खास साड़ियाँ","हमारी नई साड़ियाँ देखें।","सभी उत्पाद देखें","कोई साड़ी नहीं मिली","दूसरा रंग, शैली या कीमत आज़माएँ।","उत्पाद तैयार हो रहे हैं","नई साड़ियाँ जल्द यहाँ दिखेंगी।"],
    ta:["இப்போது காண்க","சிறப்புச் சேலைகள்","புதிய சேலைகளைப் பாருங்கள்.","அனைத்தையும் காண்க","பொருத்தமான சேலைகள் இல்லை","வேறு நிறம், வகை அல்லது விலையை முயலவும்.","தயாராகிறது","புதிய சேலைகள் விரைவில் இங்கே தோன்றும்."],
    kn:["ಈಗ ನೋಡಿ","ವಿಶೇಷ ಸೀರೆಗಳು","ಹೊಸ ಸೀರೆಗಳನ್ನು ನೋಡಿ.","ಎಲ್ಲಾ ಉತ್ಪನ್ನಗಳನ್ನು ನೋಡಿ","ಹೊಂದುವ ಸೀರೆಗಳು ಸಿಗಲಿಲ್ಲ","ಬೇರೆ ಬಣ್ಣ, ಶೈಲಿ ಅಥವಾ ಬೆಲೆಯನ್ನು ಪ್ರಯತ್ನಿಸಿ.","ಉತ್ಪನ್ನಗಳು ಸಿದ್ಧವಾಗುತ್ತಿವೆ","ಹೊಸ ಸೀರೆಗಳು ಶೀಘ್ರದಲ್ಲೇ ಕಾಣಿಸುತ್ತವೆ."]
  };
  const [shop,featured,subtitle,viewAll,empty,hint,waiting,soon] =
    copy[locale?.split("-")[0]] ?? copy.en;
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] =
    useState("");

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [searchQuery]);

  const filteredProducts = useMemo(
    () =>
      filterProductsByQuery(
        products,
        debouncedSearchQuery,
        locale
      ),
    [
      products,
      debouncedSearchQuery,
      locale
    ]
  );

  return (
    <main className="home-page">
      <div className="home-search">
        <SearchAI onSearchChange={setSearchQuery} />
      </div>


      <section
        id="featured-products"
        className="section home-products home-products--first"
      >
        <div className="container">
          <SectionHeader
            eyebrow={shop}
            title={featured}
            description={subtitle}
          />

          {filteredProducts.length > 0 ? (
            <>
              <div className="home-products__grid">
                {filteredProducts
                  .slice(0, 6)
                  .map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                    />
                  ))}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  marginTop: "24px"
                }}
              >
                <a
                  href="/products"
                  className="btn btn--primary"
                >
                  {viewAll} →
                </a>
              </div>
            </>
          ) : (
            <div className="home-products__empty card">
              <h3>{searchQuery ? empty : waiting}</h3>
              <p>{searchQuery ? hint : soon}</p>
            </div>
          )}
        </div>
      </section>

      <CategorySection />
      <HeroSection />
    </main>
  );
}

export default Home;
