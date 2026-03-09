import React, { useEffect, useState } from "react";
import "./Dosha.css";

const DoshaChecker = () => {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/dosha-questions")
      .then((res) => res.json())
      .then((data) => {
        setQuestions(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching questions:", err);
        setLoading(false);
      });
  }, []);

  const handleNext = () => {
    if (!selectedOption) return;

    const updatedAnswers = [...answers, selectedOption];
    setAnswers(updatedAnswers);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null); // 👈 clears selection properly
    } else {
      predictDosha(updatedAnswers);
    }
  };

  const predictDosha = async (finalAnswers) => {
    try {
      const response = await fetch("http://localhost:5000/predict-dosha", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ answers: finalAnswers })
      });

      const data = await response.json();
      setResult(data);

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error("Prediction error:", error);
    }
  };

  const restartQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setResult(null);
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (questions.length === 0) return <div>No questions available.</div>;

  return (
    <div className="page-wrapper">
      <h1 className="main-title">NatureMedica Dosha Assessment</h1>

      <div className={`main-container ${result ? "result-mode" : ""}`}>
        {!result ? (
          <div className="card question-card" key={currentIndex}>
            <p className="progress">
              Question {currentIndex + 1} of {questions.length}
            </p>

            <h2 className="question">
              {questions[currentIndex].question}
            </h2>

            <div className="options">
              {Object.entries(questions[currentIndex].options).map(
                ([key, option]) => (
                  <label
                    key={key}
                    className={`option-card ${
                      selectedOption === option.dosha ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${currentIndex}`}
                      value={option.dosha}
                      checked={selectedOption === option.dosha}
                      onChange={() => setSelectedOption(option.dosha)}
                    />
                    {option.text}
                  </label>
                )
              )}
            </div>

            <button
              className="next-btn"
              onClick={handleNext}
              disabled={!selectedOption}
            >
              {currentIndex === questions.length - 1
                ? "Show My Dosha"
                : "Next"}
            </button>
          </div>
        ) : (
          <div className="card result-card">
            
            {/* CENTER SECTION */}
            <div className="result-top">
              <h2>Your Dominant Dosha</h2>
              <h1 className="dominant">{result.dominant_dosha}</h1>

              <div className="probabilities">
                <p>Vata: {result.probabilities?.Vata}%</p>
                <p>Pitta: {result.probabilities?.Pitta}%</p>
                <p>Kapha: {result.probabilities?.Kapha}%</p>
              </div>
            </div>

            <hr />

            {/* DETAILS SECTION */}
            <h3>{result.details?.title}</h3>
            <p className="overview">{result.details?.overview}</p>

            <Section title="Physical Traits" data={result.details?.physical_traits} />
            <Section title="Emotional Traits" data={result.details?.emotional_traits} />
            <Section title="Common Imbalances" data={result.details?.imbalances} />
            <Section title="Recommended Diet" data={result.details?.diet?.recommended} />
            <Section title="Foods To Avoid" data={result.details?.diet?.avoid} />
            <Section title="Lifestyle Tips" data={result.details?.lifestyle} />
            <Section title="Helpful Herbs" data={result.details?.herbs} />
          </div>
          
        )}
      </div>
    </div>
  );
};

const Section = ({ title, data }) => {
  if (!data) return null;

  return (
    <>
      <h4>{title}</h4>
      <ul>
        {data.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </>
  );
};

export default DoshaChecker;