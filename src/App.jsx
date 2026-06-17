import { useState, useMemo } from 'react'
import {
  ShieldAlert, Loader, Download, RotateCcw, Eye, EyeOff, Sparkles,
  AlertTriangle, ListChecks, FileCheck2, LifeBuoy, ChevronDown,
  Copy, Check, HardHat, Zap, Flame, Wind, Activity, Cog, Code2
} from 'lucide-react'
import styles from './App.module.css'

const DOMAINS = [
  'Electrical Systems', 'Mechanical / Machinery', 'Civil / Construction',
  'Chemical / Process Plant', 'Robotics & Automation', 'Electronics / PCB & Embedded',
  'Renewable Energy (Solar/Wind)', 'General / Other'
]

const EXAMPLE = {
  description: `A semi-autonomous mobile robot for warehouse material handling. The robot is powered by a 24V 20Ah LiFePO4 battery pack and uses two 250W brushed DC motors for locomotion. It has a 6-DOF robotic arm (electric servo-driven) capable of picking up boxes weighing up to 5kg from shelves up to 1.8m high. Navigation uses a 2D LIDAR sensor and an onboard camera with an embedded computer (Raspberry Pi 4) running the control software. The robot operates in a warehouse alongside human workers during both day and night shifts, charges via a docking station with exposed charging contacts, and has an emergency stop button on its chassis. The arm has pinch points near its joints, and the chassis has exposed wiring near the battery compartment.`,
  domain: 'Robotics & Automation'
}

const CATEGORY_ICONS = {
  'Electrical': Zap,
  'Mechanical': Cog,
  'Chemical': Wind,
  'Fire': Flame,
  'Fire/Explosion': Flame,
  'Ergonomic': Activity,
  'Environmental': Wind,
  'Software/Functional Safety': Code2,
  'Software': Code2,
  'Other': ShieldAlert,
}

const TABS = [
  { id: 'hazards', label: 'Hazard Analysis', icon: AlertTriangle },
  { id: 'checklist', label: 'Safety Checklist', icon: ListChecks },
  { id: 'standards', label: 'Applicable Standards', icon: FileCheck2 },
  { id: 'emergency', label: 'Emergency Procedures', icon: LifeBuoy },
]

function getCategoryIcon(cat) {
  return CATEGORY_ICONS[cat] || ShieldAlert
}

function severityClass(sev) {
  const s = (sev || '').toLowerCase()
  if (s === 'critical') return styles.sevCritical
  if (s === 'high') return styles.sevHigh
  if (s === 'medium') return styles.sevMedium
  return styles.sevLow
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false)
  return (
    <button className={styles.copyBtn} onClick={() => {
      navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }}>
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

export default function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('sg_key') || '')
  const [showKey, setShowKey] = useState(false)
  const [description, setDescription] = useState('')
  const [domain, setDomain] = useState('Robotics & Automation')
  const [standardsFocus, setStandardsFocus] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('hazards')
  const [result, setResult] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [checkedItems, setCheckedItems] = useState({})
  const [collapsed, setCollapsed] = useState({})

  const saveKey = k => { setApiKey(k); localStorage.setItem('sg_key', k) }

  const loadExample = () => {
    setDescription(EXAMPLE.description)
    setDomain(EXAMPLE.domain)
  }

  const reset = () => {
    setDescription('')
    setStandardsFocus('')
    setResult(null)
    setErrorMsg('')
    setCheckedItems({})
    setCollapsed({})
  }

  const generate = async () => {
    if (!apiKey) { setErrorMsg('Please enter your Claude API key.'); return }
    if (!description.trim()) { setErrorMsg('Please describe your project design.'); return }
    setErrorMsg('')
    setLoading(true)
    setResult(null)
    setCheckedItems({})

    const systemPrompt = `You are SafeGuard AI, an expert safety engineer who reviews engineering project designs and produces hazard analyses and safety checklists referencing relevant industry standards (ISO, OSHA, IEEE, NFPA, IEC, ANSI, etc.).

Project domain: ${domain}
${standardsFocus.trim() ? `Specific standards focus requested by user: ${standardsFocus.trim()}` : ''}

Respond with ONLY valid JSON (no markdown fences, no preamble) matching exactly this schema:

{
  "projectSummary": "2-3 sentence summary of the project and its key safety-relevant characteristics",
  "hazards": [
    {
      "category": "one of: Electrical, Mechanical, Chemical, Fire/Explosion, Ergonomic, Environmental, Software/Functional Safety, Other",
      "severity": "Critical | High | Medium | Low",
      "hazard": "short hazard title",
      "description": "1-2 sentences describing the hazard and how it could cause harm",
      "affectedComponent": "which part/component/process this relates to",
      "mitigation": "concrete recommended mitigation or control measure"
    }
  ],
  "checklist": [
    {
      "category": "a checklist category name, e.g. 'Electrical Safety', 'Mechanical Guarding', 'Battery & Energy Storage', 'PPE & Training', 'Software & Functional Safety', 'Fire Safety', 'Environmental Compliance'",
      "items": [
        {"item": "a specific, actionable checklist item phrased as a verification task", "standardRef": "relevant standard code, e.g. 'IEC 61508' or 'OSHA 1910.147' or 'ISO 12100'", "rationale": "brief reason this check matters"}
      ]
    }
  ],
  "applicableStandards": [
    {"code": "standard code/number, e.g. 'ISO 12100'", "title": "full title of the standard", "relevance": "1-2 sentences on why this standard applies to this project"}
  ],
  "emergencyProcedures": [
    "a specific recommended emergency procedure or response plan item, as a complete sentence"
  ]
}

Requirements:
- Identify 6-10 hazards covering multiple categories relevant to the project, with realistic severity distribution (include at least 1 Critical or High severity item if genuinely warranted).
- Provide 4-7 checklist categories, each with 3-6 specific items. Items must be actionable verification tasks (e.g. "Verify emergency stop button is reachable within 0.5s from operator position and meets ISO 13850").
- Reference real, plausible standard codes (ISO, IEC, OSHA, IEEE, NFPA, ANSI, RoHS, etc.) appropriate to ${domain}.
- Provide 5-8 applicable standards with brief relevance explanations.
- Provide 5-8 emergency procedure items covering scenarios relevant to the identified hazards (fire, electrical fault, mechanical entrapment, chemical spill, etc. as applicable).`

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4500,
          system: systemPrompt,
          messages: [{ role: 'user', content: `Project design description:\n\n${description}` }],
        }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error.message)
      let text = data.content[0].text.trim()
      text = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '')
      const parsed = JSON.parse(text)
      setResult(parsed)
      setActiveTab('hazards')
    } catch (err) {
      setErrorMsg('Error: ' + err.message + ' — try regenerating.')
    }
    setLoading(false)
  }

  const toggleItem = (key) => setCheckedItems(c => ({ ...c, [key]: !c[key] }))
  const toggleCollapse = (cat) => setCollapsed(c => ({ ...c, [cat]: !c[cat] }))

  const totalItems = useMemo(() => {
    if (!result) return 0
    return result.checklist.reduce((sum, c) => sum + c.items.length, 0)
  }, [result])

  const checkedCount = useMemo(() => Object.values(checkedItems).filter(Boolean).length, [checkedItems])
  const progress = totalItems > 0 ? Math.round((checkedCount / totalItems) * 100) : 0

  const hazardCounts = useMemo(() => {
    if (!result) return { Critical: 0, High: 0, Medium: 0, Low: 0 }
    const counts = { Critical: 0, High: 0, Medium: 0, Low: 0 }
    result.hazards.forEach(h => { if (counts[h.severity] !== undefined) counts[h.severity]++ })
    return counts
  }, [result])

  const exportReport = () => {
    if (!result) return
    let md = `# Safety Analysis Report\n\n**Domain:** ${domain}\n\n${result.projectSummary}\n\n`

    md += `## Hazard Analysis\n\n`
    result.hazards.forEach((h, i) => {
      md += `### ${i + 1}. [${h.severity.toUpperCase()}] ${h.hazard} (${h.category})\n\n`
      md += `- **Affected Component:** ${h.affectedComponent}\n`
      md += `- **Description:** ${h.description}\n`
      md += `- **Mitigation:** ${h.mitigation}\n\n`
    })

    md += `## Safety Checklist\n\n`
    result.checklist.forEach(c => {
      md += `### ${c.category}\n\n`
      c.items.forEach((item, i) => {
        const key = `${c.category}-${i}`
        const mark = checkedItems[key] ? 'x' : ' '
        md += `- [${mark}] ${item.item} _(Ref: ${item.standardRef})_\n`
      })
      md += '\n'
    })

    md += `## Applicable Standards\n\n`
    result.applicableStandards.forEach(s => {
      md += `- **${s.code}** — ${s.title}\n  - ${s.relevance}\n`
    })

    md += `\n## Emergency Procedures\n\n`
    result.emergencyProcedures.forEach((p, i) => { md += `${i + 1}. ${p}\n` })

    const blob = new Blob([md], { type: 'text/markdown' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `safety-report-${Date.now()}.md`
    a.click()
  }

  return (
    <div className={styles.app}>
      <div className={styles.hazardStripe} />
      <header className={styles.header}>
        <div className={styles.logoArea}>
          <div className={styles.logoIcon}><ShieldAlert size={18} /></div>
          <span className={styles.logoText}>Safe<span className={styles.logoAccent}>Guard</span> AI</span>
          <span className={styles.logoSub}>Hazard Analysis & Checklists</span>
        </div>
        <div className={styles.keyArea}>
          <span className={styles.keyLabel}>API KEY</span>
          <input
            type={showKey ? 'text' : 'password'}
            className={styles.keyInput}
            placeholder="sk-ant-..."
            value={apiKey}
            onChange={e => saveKey(e.target.value)}
          />
          <button className={styles.eyeBtn} onClick={() => setShowKey(v => !v)}>
            {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </header>

      <div className={styles.layout}>
        {/* Input panel */}
        <aside className={styles.inputPanel}>
          <div className={styles.panelHeader}>
            <h2><HardHat size={16} /> Project Design</h2>
            <button className={styles.exampleBtn} onClick={loadExample}>
              <Sparkles size={12} /> Load Example
            </button>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Project Domain</label>
            <select className={styles.select} value={domain} onChange={e => setDomain(e.target.value)}>
              {DOMAINS.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Project Design Description</label>
            <textarea
              className={styles.textarea}
              rows={14}
              placeholder="Describe your project: components, power sources, moving parts, materials/chemicals involved, operating environment, who operates it, and any known risk areas..."
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Specific Standards Focus (optional)</label>
            <input
              className={styles.input}
              placeholder="e.g. focus on ISO 12100 and IEC 61508..."
              value={standardsFocus}
              onChange={e => setStandardsFocus(e.target.value)}
            />
          </div>

          {errorMsg && <div className={styles.errorBox}><AlertTriangle size={13} /> {errorMsg}</div>}

          <div className={styles.btnRow}>
            <button className={styles.generateBtn} onClick={generate} disabled={loading}>
              {loading ? <Loader size={15} className={styles.spin} /> : <Sparkles size={15} />}
              {loading ? 'Analyzing Hazards...' : 'Generate Safety Checklist'}
            </button>
            <button className={styles.iconBtn} onClick={reset} title="Reset"><RotateCcw size={15} /></button>
          </div>
        </aside>

        {/* Results panel */}
        <main className={styles.resultsPanel}>
          {!result && !loading && (
            <div className={styles.emptyState}>
              <ShieldAlert size={48} color="var(--border2)" />
              <h3>No safety analysis generated yet</h3>
              <p>Describe your project design on the left and click <strong>Generate Safety Checklist</strong> to get:</p>
              <ul>
                <li><AlertTriangle size={13} /> Hazard analysis with severity ratings</li>
                <li><ListChecks size={13} /> Categorized, checkable safety checklist</li>
                <li><FileCheck2 size={13} /> Applicable ISO / OSHA / IEEE standards</li>
                <li><LifeBuoy size={13} /> Emergency response procedures</li>
              </ul>
            </div>
          )}

          {loading && (
            <div className={styles.emptyState}>
              <Loader size={40} className={styles.spin} color="var(--safety-orange)" />
              <h3>Running safety analysis...</h3>
              <p>Claude is identifying hazards, mapping them to standards, and building your checklist.</p>
            </div>
          )}

          {result && (
            <>
              <div className={styles.summaryBar}>
                <p>{result.projectSummary}</p>
                <div className={styles.hazardCounts}>
                  {Object.entries(hazardCounts).map(([sev, count]) => count > 0 && (
                    <span key={sev} className={`${styles.countChip} ${severityClass(sev)}`}>
                      {count} {sev}
                    </span>
                  ))}
                </div>
                <button className={styles.exportBtn} onClick={exportReport}>
                  <Download size={14} /> Export Report (.md)
                </button>
              </div>

              <div className={styles.tabs}>
                {TABS.map(t => {
                  const Icon = t.icon
                  return (
                    <button key={t.id}
                      className={`${styles.tab} ${activeTab === t.id ? styles.tabActive : ''}`}
                      onClick={() => setActiveTab(t.id)}>
                      <Icon size={14} /> {t.label}
                    </button>
                  )
                })}
              </div>

              <div className={styles.tabContent}>
                {activeTab === 'hazards' && (
                  <div className={styles.hazardsList}>
                    {result.hazards.map((h, i) => {
                      const Icon = getCategoryIcon(h.category)
                      return (
                        <div key={i} className={`${styles.hazardCard} ${severityClass(h.severity)}`}>
                          <div className={styles.hazardHeader}>
                            <div className={styles.hazardHeaderLeft}>
                              <Icon size={15} />
                              <h4>{h.hazard}</h4>
                            </div>
                            <div className={styles.hazardBadges}>
                              <span className={styles.catBadge}>{h.category}</span>
                              <span className={`${styles.sevBadge} ${severityClass(h.severity)}`}>{h.severity}</span>
                            </div>
                          </div>
                          <p className={styles.hazardDesc}>{h.description}</p>
                          <div className={styles.hazardMeta}>
                            <div className={styles.hazardMetaRow}>
                              <span className={styles.hazardMetaLabel}>Component</span>
                              <span>{h.affectedComponent}</span>
                            </div>
                          </div>
                          <div className={styles.mitigationBox}>
                            <ShieldAlert size={12} />
                            <span><strong>Mitigation:</strong> {h.mitigation}</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {activeTab === 'checklist' && (
                  <div className={styles.checklistWrap}>
                    <div className={styles.progressBar}>
                      <div className={styles.progressTrack}>
                        <div className={styles.progressFill} style={{ width: `${progress}%` }} />
                      </div>
                      <span className={styles.progressLabel}>{checkedCount} / {totalItems} verified ({progress}%)</span>
                    </div>

                    {result.checklist.map((cat, ci) => {
                      const Icon = getCategoryIcon(cat.category.split(' ')[0]) || ShieldAlert
                      const isCollapsed = collapsed[cat.category]
                      return (
                        <div key={ci} className={styles.checklistCategory}>
                          <button className={styles.categoryHeader} onClick={() => toggleCollapse(cat.category)}>
                            <div className={styles.categoryHeaderLeft}>
                              <ChevronDown size={15} className={isCollapsed ? styles.chevCollapsed : ''} />
                              <span>{cat.category}</span>
                            </div>
                            <span className={styles.categoryCount}>{cat.items.length} items</span>
                          </button>
                          {!isCollapsed && (
                            <div className={styles.categoryItems}>
                              {cat.items.map((item, ii) => {
                                const key = `${cat.category}-${ii}`
                                return (
                                  <label key={ii} className={styles.checkItem}>
                                    <input type="checkbox" checked={!!checkedItems[key]} onChange={() => toggleItem(key)} />
                                    <div className={styles.checkBody}>
                                      <div className={styles.checkText}>{item.item}</div>
                                      <div className={styles.checkMeta}>
                                        <span className={styles.checkStandard}>{item.standardRef}</span>
                                        <span className={styles.checkRationale}>{item.rationale}</span>
                                      </div>
                                    </div>
                                  </label>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}

                {activeTab === 'standards' && (
                  <div className={styles.standardsList}>
                    {result.applicableStandards.map((s, i) => (
                      <div key={i} className={styles.standardCard}>
                        <div className={styles.standardCode}>{s.code}</div>
                        <div className={styles.standardBody}>
                          <div className={styles.standardTitle}>{s.title}</div>
                          <p>{s.relevance}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'emergency' && (
                  <div className={styles.emergencyCard}>
                    <div className={styles.emergencyHeader}>
                      <span><LifeBuoy size={14} /> Emergency Response Procedures</span>
                      <CopyBtn text={result.emergencyProcedures.map((p, i) => `${i + 1}. ${p}`).join('\n')} />
                    </div>
                    <ol className={styles.emergencyList}>
                      {result.emergencyProcedures.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
