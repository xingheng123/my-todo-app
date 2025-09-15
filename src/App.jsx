import { useState, useEffect } from "react";

function App() {
  const [input, setInput] = useState("");
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);
  const [level, setLevel] = useState("simple"); 
  const [savedPlans, setSavedPlans] = useState([]);

  useEffect(() => {
    const storedPlans = JSON.parse(localStorage.getItem("plans")) || [];
    setSavedPlans(storedPlans);
  }, []);

  const savePlan = (newPlan) => {
    const updatedPlans = [...savedPlans, { input, level, plan: newPlan, time: new Date().toLocaleString() }];
    setSavedPlans(updatedPlans);
    localStorage.setItem("plans", JSON.stringify(updatedPlans));
  };

  const generatePlan = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setPlan("");

    let detailPrompt = "";
    if (level === "simple") {
      detailPrompt = "生成一个简单的计划，只列出任务清单。";
    } else if (level === "detailed") {
      detailPrompt = "生成一个详细的计划，包含每天的饮食、运动安排，表格展示。";
    } else {
      detailPrompt = "生成一个专业级别的计划，包含一周饮食、运动、时间安排、睡眠建议，详细到每天，用 markdown 表格。";
    }

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "你是一个专业的健身和生活规划教练。" },
            { role: "user", content: `需求：${input}\n请按照${detailPrompt}` },
          ],
        }),
      });

      const data = await response.json();
      if (data.choices && data.choices.length > 0) {
        const newPlan = data.choices[0].message.content;
        setPlan(newPlan);
        savePlan(newPlan);
      } else {
        setPlan("⚠️ 没有生成内容，请检查 API Key 或提示词。");
      }
    } catch (error) {
      console.error("生成失败：", error);
      setPlan("❌ 生成失败，请检查 API Key 或网络。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl p-6 sm:p-10">
        <h1 className="text-3xl sm:text-4xl font-bold mb-6 text-center text-gray-800">
          📅 我的 AI 计划清单
        </h1>

        <textarea
          className="w-full border border-gray-300 rounded-lg p-4 mb-4 text-lg focus:ring-2 focus:ring-green-400"
          rows="3"
          placeholder="输入需求，比如：我需要一个健身增重计划"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <select
            className="flex-1 border border-gray-300 rounded-lg p-3 text-lg"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            <option value="simple">简单计划</option>
            <option value="detailed">详细计划</option>
            <option value="professional">专业计划</option>
          </select>

          <button
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg text-lg shadow-md"
            onClick={generatePlan}
            disabled={loading}
          >
            {loading ? "生成中..." : "生成计划"}
          </button>
        </div>

        {plan && (
          <div className="mt-6 bg-gray-50 p-6 rounded-lg border">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">📝 当前生成的计划</h2>
            <div className="overflow-x-auto">
              <pre className="whitespace-pre-wrap text-lg leading-relaxed">{plan}</pre>
            </div>
          </div>
        )}

        {savedPlans.length > 0 && (
          <div className="mt-10">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">📚 历史计划记录</h2>
            <div className="space-y-4">
              {savedPlans.map((p, index) => (
                <div key={index} className="p-4 border rounded-lg bg-white shadow-sm">
                  <p className="text-sm text-gray-500">生成时间：{p.time}</p>
                  <p className="text-sm text-gray-500">类型：{p.level}</p>
                  <p className="text-base text-gray-600">输入：{p.input}</p>
                  <div className="overflow-x-auto mt-2">
                    <pre className="whitespace-pre-wrap text-lg leading-relaxed">{p.plan}</pre>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
