import React from "react";
import "./Learning.css";

function ArticleCard({ title, description, url }) {
  return (
    <div className="card">
      <h3 className="card-header">{title}</h3>
      <p className="card-desc">{description}</p>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="card-link"
      >
        Read more
      </a>
    </div>
  );
}

function Learning() {
  const articles = [
    {
      title: "Timeless Tulsi: The Holistic Benefits of Sacred Holy Basil",
      description:
        "Learn how Tulsi supports immunity, purifies blood, and reduces stress.",
      url: "https://paavaniayurveda.com/blogs/the-ayurvedic-lifestyle/timeless-tulsi-the-holistic-benefits-of-sacred-holy-basil",
    },
    {
      title: "Turmeric: Ayurveda's Golden Spice for Skin, Immunity, Healing",
      description:
        "Discover turmeric’s power as an anti-inflammatory and radiant skin enhancer.",
      url: "https://blog.theayurvedaexperience.com/turmeric-ayurvedas-golden-spice-for-skin-immunity-healing/",
    },
    {
      title: "Know About The Amazing Tulsi Herb Benefits",
      description:
        "Tulsi’s antibacterial, adaptogenic & stress-relieving properties explained.",
      url: "https://blog.theayurvedaexperience.com/sacred-tulsi-ayurvedas-green-elixir-for-health-and-harmony/",
    },
    {
      title:
        "The Health Benefits and Uses of a Mind-Boosting Brain Tonic (Brahmi)",
      description:
        "How Brahmi boosts memory, calms nerves, and enhances brain function.",
      url: "https://svasthaayurveda.com/brahmi-the-health-benefits-and-uses-of-a-mind-boosting-brain-tonic/",
    },
    {
      title: "Holy Basil Benefits: Ayurveda Herbal Medicine",
      description:
        "Holy basil (Tulsi) for immunity, stress relief, inflammation & more.",
      url: "https://medericenter.org/the-mederi-blog/holy-basil-an-herb-with-incomparable-benefits.html",
    },
    {
      title: "11 Pure Herbs That Help Support Immunity and Digestion",
      description:
        "Includes Aloe Vera, Neem, Tulsi & Amla with uses for digestion & skin.",
      url: "https://www.baidyanathayurved.com/blogs/blogs/11-pure-herbs-that-help-support-immunity-and-digestion",
    },
    {
      title: "The Benefits of Amla",
      description:
        "Amla (Emblica officinalis) is a powerful rejuvenating adaptogen in Ayurveda.",
      url: "https://www.banyanbotanicals.com/pages/plants-amla-amalaki",
    },
    {
      title: "Ayurvedic Health Benefits of Clove",
      description:
        "Clove supports immunity, digestion, oral health, and overall wellness.",
      url: "https://ayurved.dpu.edu.in/blogs/ayurvedic-health-benefits-of-clove",
    },
    {
      title:
        "An Overview on Ashwagandha: A Rasayana (Rejuvenator) of Ayurveda",
      description:
        "Ashwagandha is a traditional Rasayana herb used for strength and vitality.",
      url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3252722/",
    },
  ];

  return (
    <div className="learning-page">
      <h2 className="content-heading">Articles & Blogs</h2>

      <div className="content">
        {articles.map((a, idx) => (
          <ArticleCard
            key={idx}
            title={a.title}
            description={a.description}
            url={a.url}
          />
        ))}
      </div>
    </div>
  );
}

export default Learning;
