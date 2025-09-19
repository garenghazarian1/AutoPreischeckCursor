"use client";

export default function ToDoList() {
  return (
    <>
      <h2>done</h2>
      <p> ui ux inhecmenr</p>
      <p>
        🔍 Two Search Modes:
        <p> HSN/TSN + KM form</p>
        <p>Brand → Model → Type + KM form</p>
        <p>⚙️ Dynamic Filtering for models/types based on selected brand</p>
        <p>🧠 OpenAI API Integration:</p>
        <p>Clean and smart prompt returns 3 price tiers (min, market, max)</p>
        <p>
          {" "}
          💾 Local car database (carDataOutput.json) with clean hierarchy and
          dynamic filtering
        </p>
        <p>💬 Live field validation on both forms</p>
        <p>🚨 Error handling + warning messages for incomplete inputs</p>
        <p>📄 Custom 404 page (Not Found)</p>
        <p>📥 Loading spinner (SVG) while waiting for OpenAI response</p>
        <p>🗂️ App Manifest created for PWA behavior</p>
        <p>🌍 Multilingual & Platform Support</p>
        <p>🌐 Custom i18n setup (uses next-intl fallback system-free)</p>
        <p>🇩🇪 Default language: German (but multilingual-ready)</p>
        <p>🌐 Uses locales/*.json for translation</p>
        <p>📱 Favicon set for Android, iOS, Desktop</p>
        <p>📲 Responsive design using media queries</p>
        <p>💅 UI/UX & Animations</p>
        <p>🖼️ Logo image or inline SVG choice</p>
        <p>🎥 Framer Motion used for:</p>
        <p>Title/subtitle fade/slide-in</p>
        <p>Staggered input animations</p>
        <p>Modal entry animation</p>
        <p>Button hover effects</p>
        <p>
          🧠 Tooltip + Input info tips with helpful visuals and explanations
        </p>
        <p>🎨 Consistent color and spacing (CSS Modules)</p>
        <p>📱 Designed mobile-first</p>
      </p>
      <p>
        6. Visual price bar chart Show price levels (low/avg/high) using
        Chart.js DONE
      </p>

      <h2>5. Legal Pages</h2>

      <p>Impressum (done?)</p>
      <p>Datenschutzerklärung (DSGVO!)</p>

      <p>Disclaimer: “Price is estimation, not a guarantee…”</p>
      <p>➡️ Protects you legally in Germany */</p>
      <p>footer</p>

      <p>
        8. Server-side form validation (API) Add validation in your API too, not
        just frontend
      </p>

      {/* TO Do  */}

      <h2>to do </h2>

      <p>basket of search</p>

      <p>4. Reset button Add a button to clear all inputs in either form</p>
      <h2>🧠 Advanced Features</h2>
      <p>
        5. Save last form state Store inputs in localStorage to restore on
        refresh
      </p>
      <p>google integration</p>
    </>
  );
}
