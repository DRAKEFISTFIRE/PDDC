import React, {useState} from "react";
import "./page.css";
import { useLanguage } from "../language/language.js";

function HomeCiudadano() {
  const { t } = useLanguage("homeCiudadano");
  {/*al clicar arrowDespleg*/}

  const [showArrowOptions, setShowArrowOptions] = useState(false);

  const toggleArrowOptions = () => {
    setShowArrowOptions(!showArrowOptions);
  };

  return (
<div className="home-policia2">

      {/* BANNER */}
      <section className="banner2">
        <img
          src="/images/bannerPolicias.png"
          alt="Police patrol in city"
        />

        {/* Overlay gradient */}
        <div className="banner-overlay2" />

        {/* Content */}
        <div className="banner-content2">
          <div className="banner-left2">
            {/* Logo */}
            <img
              src="/images/logoPDDC.png"
              alt="Police Simulator Logo"
              className="banner-logo2"
            />

            {/* BOTÓN estilo videojuego/futurista */}
            <button className="futuristic-button2">
              {t("bannerboton")}
            </button>

          </div>
        </div>
      </section>


<section id="sectionImageText" className="blue-container">

  <div className="blue-block right">
    <div className="blue-image">
      <img src="images/enviarcaso.png" alt={t("sectionBlue_block1_title")} />
    </div>
    <div className="blue-content">
      <h2>{t("sectionBlue_block1_title")}</h2>
      <p>{t("sectionBlue_block1_text")}</p>
      <a href="/enviarCasos" className="blue-button">{t("sectionBlue_block1_button")}</a>
    </div>
  </div>

  <div className="blue-block left">
    <div className="blue-image">
      <img src="images/empadronament.png" alt={t("sectionBlue_block2_title")} />
    </div>
    <div className="blue-content">
      <h2>{t("sectionBlue_block2_title")}</h2>
      <p>{t("sectionBlue_block2_text")}</p>
      <a href="/tramites" className="blue-button">{t("sectionBlue_block2_button")}</a>
    </div>
  </div>

  <div className="blue-block right">
    <div className="blue-image">
      <img src="images/botiga.png" alt={t("sectionBlue_block3_title")} />
    </div>
    <div className="blue-content">
      <h2>{t("sectionBlue_block3_title")}</h2>
      <p>{t("sectionBlue_block3_text")}</p>
      <a href="/botiga-online" className="blue-button">{t("sectionBlue_block3_button")}</a>
    </div>
  </div>

  <div className="blue-block left">
    <div className="blue-image">
      <img src="images/comprovar.png" alt={t("sectionBlue_block4_title")} />
    </div>
    <div className="blue-content">
      <h2>{t("sectionBlue_block4_title")}</h2>
      <p>{t("sectionBlue_block4_text")}</p>
      <a href="/justificar-compra" className="blue-button">{t("sectionBlue_block4_button")}</a>
    </div>
  </div>

</section>



    {/* Secció destacada amb imatge */}
<section id="seccio1" className="home-highlight">
  <div className="highlight-content">
    <div className="highlight-text">
      <h2>{t("highlightTitle")}</h2>
      <p>{t("highlightText")}</p>
    </div>
    <div className="highlight-image">
      <img src="/images/section1.png" alt={t("highlightTitle")} />
    </div>
  </div>
</section>
<div className="arrow-wrapper">
  <div
    className={`arrow-container ${showArrowOptions ? "open" : ""}`}
    onClick={toggleArrowOptions}
  >
    <img src="/images/iconPerson.webp" alt={t("highlightTitle")} />
  </div>

{showArrowOptions && (
  <div className="arrow-options">
    <button className="option-btn" onClick={() => {
      document.getElementById("sectionImageText").scrollIntoView({ behavior: "smooth" });
    }}>
      {t("optionarrow1")}
    </button>
  </div>
)}
</div>

</div>

  );
}

export default HomeCiudadano;
