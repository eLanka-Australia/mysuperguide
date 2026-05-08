"use client";

import { useEffect, useState } from "react";

type Scenario = "eofy" | "employer" | "retirement" | "health";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const scenarioLabels: Record<Scenario, string> = {
  eofy: "EOFY Contribution Check",
  employer: "Employer / Payday Super",
  retirement: "Retirement Readiness Lite",
  health: "Super Health Check",
};

export default function Home() {
  const [scenario, setScenario] = useState<Scenario>("eofy");

  const [age, setAge] = useState("");
  const [income, setIncome] = useState("");
  const [employerContributions, setEmployerContributions] = useState("");
  const [extraContributions, setExtraContributions] = useState("");
  const [superBalance, setSuperBalance] = useState("");
  const [retirementAge, setRetirementAge] = useState("");
  const [desiredRetirementIncome, setDesiredRetirementIncome] = useState("");
  const [fundName, setFundName] = useState("");
  const [fees, setFees] = useState("");
  const [investmentOption, setInvestmentOption] = useState("");

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const [showSnapshot, setShowSnapshot] = useState(false);

  const [assets, setAssets] = useState({
    super: "",
    property: "",
    shares: "",
    cash: "",
  });

  const [liabilities, setLiabilities] = useState({
    mortgage: "",
    investmentLoan: "",
    creditCard: "",
    other: "",
  });

  useEffect(() => {
    const incomeNumber = Number(income);

    if (!incomeNumber || incomeNumber <= 0) {
      setEmployerContributions("");
      return;
    }

    const estimatedSg = Math.round(incomeNumber * 0.12);
    setEmployerContributions(String(estimatedSg));
  }, [income]);

  const calculateNetWorth = () => {
    const totalAssets =
      Number(assets.super || 0) +
      Number(assets.property || 0) +
      Number(assets.shares || 0) +
      Number(assets.cash || 0);

    const totalLiabilities =
      Number(liabilities.mortgage || 0) +
      Number(liabilities.investmentLoan || 0) +
      Number(liabilities.creditCard || 0) +
      Number(liabilities.other || 0);

    return {
      totalAssets,
      totalLiabilities,
      netWorth: totalAssets - totalLiabilities,
    };
  };

  const getDefaultQuestion = () => {
    if (scenario === "eofy") {
      return "Please analyse my EOFY super contribution opportunity.";
    }

    if (scenario === "employer") {
      return "Please explain how SG and Payday Super may affect me as an employer.";
    }

    if (scenario === "retirement") {
      return "Please provide a simple retirement readiness check based on my details.";
    }

    return "Please provide a simple super health check based on my details.";
  };

  const buildScenarioPrompt = () => {
    const snapshot = calculateNetWorth();

    return `
Selected assistant:
${scenarioLabels[scenario]}

Core profile:
- Age: ${age || "not provided"}
- Annual income: $${income || "not provided"}
- Current super balance: $${superBalance || assets.super || "not provided"}

EOFY contribution details:
- Employer SG contributions: $${employerContributions || "not provided"}
- Extra concessional contributions: $${extraContributions || "not provided"}

Retirement readiness details:
- Target retirement age: ${retirementAge || "not provided"}
- Desired annual retirement income: $${desiredRetirementIncome || "not provided"}

Super health check details:
- Fund name: ${fundName || "not provided"}
- Annual fees: $${fees || "not provided"}
- Investment option: ${investmentOption || "not provided"}

Financial snapshot:
Assets:
- Super: $${assets.super || superBalance || "not provided"}
- Property: $${assets.property || "not provided"}
- Shares / ETFs: $${assets.shares || "not provided"}
- Cash / savings: $${assets.cash || "not provided"}

Liabilities:
- Mortgage: $${liabilities.mortgage || "not provided"}
- Investment loan: $${liabilities.investmentLoan || "not provided"}
- Credit card / personal debt: $${liabilities.creditCard || "not provided"}
- Other liabilities: $${liabilities.other || "not provided"}

Calculated snapshot:
- Total assets: $${snapshot.totalAssets}
- Total liabilities: $${snapshot.totalLiabilities}
- Estimated net worth: $${snapshot.netWorth}

User question:
${message || getDefaultQuestion()}
`;
  };

  const sendMessage = async () => {
    if (loading) return;

    const combinedMessage = buildScenarioPrompt();

    const userMessage: ChatMessage = {
      role: "user",
      content: message || getDefaultQuestion(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: combinedMessage }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "Sorry, I could not generate a response.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        },
      ]);
    }

    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <p className="text-sm uppercase tracking-widest text-blue-100">
            MySuperGuide
          </p>

          <h1 className="text-4xl font-bold mt-2">
            Smarter super guidance, step by step
          </h1>

          <p className="text-blue-100 mt-3 max-w-2xl">
            Choose a scenario, enter only the details you know, and get clear
            next steps.
          </p>

          <div className="mt-6 rounded-2xl bg-white/10 border border-white/20 p-4 text-sm text-blue-50">
            <strong>Important disclaimer:</strong> MySuperGuide is not a
            registered financial planner, does not hold an Australian Financial
            Services Licence (AFSL), and does not provide personal financial
            advice. Information shown is general information only. Please verify
            results with your super fund, the ATO, payroll provider, accountant,
            or licensed financial adviser before acting.
          </div>

          <div className="mt-6 grid md:grid-cols-4 gap-3">
            {(["eofy", "employer", "retirement", "health"] as Scenario[]).map(
              (item) => (
                <button
                  key={item}
                  onClick={() => setScenario(item)}
                  className={`rounded-2xl px-4 py-3 text-sm font-semibold border transition ${
                    scenario === item
                      ? "bg-white text-blue-800 border-white"
                      : "bg-white/10 text-white border-white/20 hover:bg-white/20"
                  }`}
                >
                  {scenarioLabels[item]}
                </button>
              )
            )}
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-8 grid lg:grid-cols-3 gap-6">
        <aside className="lg:col-span-1">
          <div className="bg-white rounded-3xl shadow-sm border p-6 sticky top-6">
            <h2 className="text-xl font-semibold mb-1">
              {scenarioLabels[scenario]}
            </h2>

            <p className="text-sm text-slate-500 mb-5">
              Enter what you know. You can leave fields blank if unsure.
            </p>

            <div className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium">Age</span>
                <input
                  className="mt-1 w-full border rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 45"
                  type="number"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium">Annual income</span>
                <input
                  className="mt-1 w-full border rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={income}
                  onChange={(e) => setIncome(e.target.value)}
                  placeholder="e.g. 120000"
                  type="number"
                />
                <span className="text-xs text-slate-500">
                  Employer SG below auto-estimates at 12%, but you can edit it.
                </span>
              </label>

              {(scenario === "eofy" || scenario === "employer") && (
                <>
                  <label className="block">
                    <span className="text-sm font-medium">
                      Employer SG contributions
                    </span>
                    <input
                      className="mt-1 w-full border rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={employerContributions}
                      onChange={(e) =>
                        setEmployerContributions(e.target.value)
                      }
                      placeholder="Auto-calculated from income at 12%"
                      type="number"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium">
                      Extra concessional contributions
                    </span>
                    <input
                      className="mt-1 w-full border rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={extraContributions}
                      onChange={(e) => setExtraContributions(e.target.value)}
                      placeholder="e.g. 0"
                      type="number"
                    />
                  </label>
                </>
              )}

              {(scenario === "retirement" || scenario === "health") && (
                <label className="block">
                  <span className="text-sm font-medium">
                    Current super balance
                  </span>
                  <input
                    className="mt-1 w-full border rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={superBalance}
                    onChange={(e) => setSuperBalance(e.target.value)}
                    placeholder="e.g. 250000"
                    type="number"
                  />
                </label>
              )}

              {scenario === "retirement" && (
                <>
                  <label className="block">
                    <span className="text-sm font-medium">
                      Target retirement age
                    </span>
                    <input
                      className="mt-1 w-full border rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={retirementAge}
                      onChange={(e) => setRetirementAge(e.target.value)}
                      placeholder="e.g. 67"
                      type="number"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium">
                      Desired annual retirement income
                    </span>
                    <input
                      className="mt-1 w-full border rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={desiredRetirementIncome}
                      onChange={(e) =>
                        setDesiredRetirementIncome(e.target.value)
                      }
                      placeholder="e.g. 70000"
                      type="number"
                    />
                  </label>
                </>
              )}

              {scenario === "health" && (
                <>
                  <label className="block">
                    <span className="text-sm font-medium">Fund name</span>
                    <input
                      className="mt-1 w-full border rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={fundName}
                      onChange={(e) => setFundName(e.target.value)}
                      placeholder="e.g. AustralianSuper"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium">
                      Annual fees, if known
                    </span>
                    <input
                      className="mt-1 w-full border rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={fees}
                      onChange={(e) => setFees(e.target.value)}
                      placeholder="e.g. 850"
                      type="number"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium">
                      Investment option
                    </span>
                    <input
                      className="mt-1 w-full border rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={investmentOption}
                      onChange={(e) => setInvestmentOption(e.target.value)}
                      placeholder="e.g. Balanced, Growth, High Growth"
                    />
                  </label>
                </>
              )}

              <p className="text-xs text-slate-600 bg-slate-50 border rounded-xl p-3">
                🔒 <strong>Your privacy matters.</strong> We do not store your
                personal information in this application. Your inputs are sent
                securely to generate a response and are not retained by us.
                Please avoid entering highly sensitive details such as TFNs,
                bank details, or myGov login information.
              </p>

              <button
                onClick={sendMessage}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white rounded-2xl px-5 py-3 font-semibold"
              >
                {loading ? "Analysing..." : `Analyse ${scenarioLabels[scenario]}`}
              </button>

              <button
                onClick={() => setShowSnapshot(!showSnapshot)}
                className="w-full text-sm text-blue-700 underline pt-2"
              >
                {showSnapshot
                  ? "Hide financial snapshot"
                  : "Add financial snapshot (optional)"}
              </button>

              {showSnapshot && (
                <div className="mt-4 space-y-4 border-t pt-4">
                  <h3 className="font-semibold">Assets</h3>

                  <input
                    className="border rounded-xl px-4 py-2 w-full"
                    placeholder="Super balance"
                    value={assets.super}
                    onChange={(e) =>
                      setAssets({ ...assets, super: e.target.value })
                    }
                    type="number"
                  />

                  <input
                    className="border rounded-xl px-4 py-2 w-full"
                    placeholder="Property value"
                    value={assets.property}
                    onChange={(e) =>
                      setAssets({ ...assets, property: e.target.value })
                    }
                    type="number"
                  />

                  <input
                    className="border rounded-xl px-4 py-2 w-full"
                    placeholder="Shares / ETFs"
                    value={assets.shares}
                    onChange={(e) =>
                      setAssets({ ...assets, shares: e.target.value })
                    }
                    type="number"
                  />

                  <input
                    className="border rounded-xl px-4 py-2 w-full"
                    placeholder="Cash / savings"
                    value={assets.cash}
                    onChange={(e) =>
                      setAssets({ ...assets, cash: e.target.value })
                    }
                    type="number"
                  />

                  <h3 className="font-semibold pt-3">Liabilities</h3>

                  <input
                    className="border rounded-xl px-4 py-2 w-full"
                    placeholder="Mortgage"
                    value={liabilities.mortgage}
                    onChange={(e) =>
                      setLiabilities({
                        ...liabilities,
                        mortgage: e.target.value,
                      })
                    }
                    type="number"
                  />

                  <input
                    className="border rounded-xl px-4 py-2 w-full"
                    placeholder="Investment loan"
                    value={liabilities.investmentLoan}
                    onChange={(e) =>
                      setLiabilities({
                        ...liabilities,
                        investmentLoan: e.target.value,
                      })
                    }
                    type="number"
                  />

                  <input
                    className="border rounded-xl px-4 py-2 w-full"
                    placeholder="Credit card / personal debt"
                    value={liabilities.creditCard}
                    onChange={(e) =>
                      setLiabilities({
                        ...liabilities,
                        creditCard: e.target.value,
                      })
                    }
                    type="number"
                  />

                  <input
                    className="border rounded-xl px-4 py-2 w-full"
                    placeholder="Other liabilities"
                    value={liabilities.other}
                    onChange={(e) =>
                      setLiabilities({
                        ...liabilities,
                        other: e.target.value,
                      })
                    }
                    type="number"
                  />
                </div>
              )}
            </div>
          </div>
        </aside>

        <section className="lg:col-span-2">
          <div className="bg-white rounded-3xl shadow-sm border min-h-[650px] flex flex-col overflow-hidden">
            <div className="border-b px-6 py-4">
              <h2 className="font-semibold">MySuperGuide Assistant</h2>
              <p className="text-sm text-slate-500">
                Current assistant: {scenarioLabels[scenario]}
              </p>
            </div>

            <div className="flex-1 p-6 space-y-4 overflow-y-auto">
              {messages.length === 0 && (
                <div className="text-center mt-20">
                  <div className="text-5xl mb-4">💬</div>
                  <h3 className="text-2xl font-bold mb-2">
                    Ask about your super
                  </h3>
                  <p className="text-slate-500">
                    Choose a scenario above, enter what you know, then click the
                    analyse button or ask a follow-up question.
                  </p>
                </div>
              )}

              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`rounded-3xl px-5 py-4 max-w-[85%] whitespace-pre-line leading-relaxed ${
                      msg.role === "user"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-900"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-3xl px-5 py-4 bg-slate-100 text-slate-600">
                    🤖 Thinking... analysing your selected scenario
                  </div>
                </div>
              )}
            </div>

            <div className="border-t p-4 bg-slate-50">
              <div className="flex gap-2">
                <input
                  className="flex-1 border rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendMessage();
                  }}
                  placeholder="Ask a follow-up question..."
                />

                <button
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white rounded-2xl px-5 py-3 font-semibold"
                  onClick={sendMessage}
                  disabled={loading}
                >
                  {loading ? "..." : "Send"}
                </button>
              </div>

              <p className="text-xs text-slate-500 mt-3">
                General information only. Not personal financial advice. Verify
                before acting.
              </p>
            </div>
          </div>
        </section>
      </section>

      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-6 py-8 grid md:grid-cols-3 gap-6 text-sm">
          <div>
            <h3 className="text-white font-semibold mb-2">MySuperGuide</h3>
            <p>
              AI-assisted general information for Australian superannuation.
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-2">Links</h3>
            <ul className="space-y-1">
              <li>About us</li>
              <li>Contact</li>
              <li>Privacy</li>
              <li>Terms of use</li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-2">Company</h3>
            <p>Developed by Mission Management Consulting Pty Ltd</p>
            <p className="mt-2">© 2026 MySuperGuide. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}