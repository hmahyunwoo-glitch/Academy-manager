import { useState, useEffect } from "react";

const SCHOOLS_KEY = "schools_db";
const STUDENTS_KEY = "students_db";
const APPLICATIONS_KEY = "applications_db";
const POSTCOLLECT_KEY = "postcollect_db";

function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

const STATUS_COLORS = {
  "지원 준비": { bg: "#1e2535", text: "#7aa2f7", border: "#3b4f7a" },
  "지원 중":   { bg: "#1e2b1e", text: "#73daca", border: "#2d5a4a" },
  "합격":      { bg: "#1e2b1a", text: "#9ece6a", border: "#3a5a20" },
  "불합격":    { bg: "#2b1e1e", text: "#f7768e", border: "#5a2a2a" },
  "출국 준비": { bg: "#2b261a", text: "#e0af68", border: "#5a4a20" },
  "완료":      { bg: "#1e1e2b", text: "#bb9af7", border: "#3a2a5a" },
};

const APP_STATUS_COLORS = {
  "준비 중":    { bg: "#1e2535", text: "#7aa2f7" },
  "제출 완료":  { bg: "#1e2b1e", text: "#73daca" },
  "심사 중":    { bg: "#2b261a", text: "#e0af68" },
  "합격":       { bg: "#1e2b1a", text: "#9ece6a" },
  "불합격":     { bg: "#2b1e1e", text: "#f7768e" },
  "대기":       { bg: "#1e1e2b", text: "#bb9af7" },
};

const EMAIL_CAT_COLORS = {
  "인터뷰 요청": "#e0af68",
  "추가 서류":   "#7aa2f7",
  "합격":        "#9ece6a",
  "불합격":      "#f7768e",
  "기타":        "#565f89",
};

const MAJORS = ["피아노", "바이올린", "첼로", "비올라", "성악", "작곡", "플루트", "기타"];
const COUNTRIES = ["미국", "영국", "둘 다"];
const STUDENT_STATUSES = ["지원 준비", "지원 중", "합격", "불합격", "출국 준비", "완료"];
const APP_STATUSES = ["준비 중", "제출 완료", "심사 중", "합격", "불합격", "대기"];
const EMAIL_CATS = ["인터뷰 요청", "추가 서류", "합격", "불합격", "기타"];
const DOCS = ["에세이", "추천서", "포트폴리오", "CV", "음대추천서", "오디션 영상"];
const AUDITION_TYPES = ["직접", "영상", "둘 다", "없음"];
const POST_CATS = ["입학 확정", "비자 준비", "재정", "출국 준비"];

function useStorage(key, init) {
  const load = () => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : init;
    } catch { return init; }
  };
  const [val, setVal] = useState(load);
  const save = (v) => { setVal(v); try { localStorage.setItem(key, JSON.stringify(v)); } catch {} };
  return [val, save];
}

const Modal = ({ title, onClose, children }) => (
  <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.7)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}
    onClick={e => e.target === e.currentTarget && onClose()}>
    <div style={{ background:"#1a1b26", border:"1px solid #2a2b3d", borderRadius:16, width:"100%", maxWidth:560, maxHeight:"90vh", overflow:"auto", padding:28 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <span style={{ fontSize:16, fontWeight:700, color:"#c0caf5" }}>{title}</span>
        <button onClick={onClose} style={{ background:"none", border:"none", color:"#565f89", cursor:"pointer", fontSize:20, lineHeight:1 }}>×</button>
      </div>
      {children}
    </div>
  </div>
);

const Pill = ({ label, style }) => (
  <span style={{ display:"inline-flex", alignItems:"center", fontSize:11, fontWeight:600, padding:"2px 8px", borderRadius:99, ...style }}>{label}</span>
);

const Input = ({ label, ...props }) => (
  <div style={{ marginBottom:14 }}>
    {label && <div style={{ fontSize:11, fontWeight:600, color:"#565f89", marginBottom:5, textTransform:"uppercase", letterSpacing:"0.05em" }}>{label}</div>}
    <input style={{ width:"100%", background:"#13141e", border:"1px solid #2a2b3d", borderRadius:8, padding:"8px 12px", color:"#c0caf5", fontSize:13, outline:"none" }} {...props} />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div style={{ marginBottom:14 }}>
    {label && <div style={{ fontSize:11, fontWeight:600, color:"#565f89", marginBottom:5, textTransform:"uppercase", letterSpacing:"0.05em" }}>{label}</div>}
    <select style={{ width:"100%", background:"#13141e", border:"1px solid #2a2b3d", borderRadius:8, padding:"8px 12px", color:"#c0caf5", fontSize:13, outline:"none" }} {...props}>
      <option value="">선택</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

const Textarea = ({ label, ...props }) => (
  <div style={{ marginBottom:14 }}>
    {label && <div style={{ fontSize:11, fontWeight:600, color:"#565f89", marginBottom:5, textTransform:"uppercase", letterSpacing:"0.05em" }}>{label}</div>}
    <textarea style={{ width:"100%", background:"#13141e", border:"1px solid #2a2b3d", borderRadius:8, padding:"8px 12px", color:"#c0caf5", fontSize:13, outline:"none", minHeight:72, resize:"vertical" }} {...props} />
  </div>
);

const Btn = ({ children, onClick, variant="primary", small }) => {
  const styles = {
    primary:   { background:"#7aa2f7", color:"#13141e" },
    secondary: { background:"#2a2b3d", color:"#c0caf5" },
    danger:    { background:"#f7768e22", color:"#f7768e", border:"1px solid #f7768e44" },
    success:   { background:"#9ece6a22", color:"#9ece6a", border:"1px solid #9ece6a44" },
  };
  return (
    <button onClick={onClick} style={{ ...styles[variant], border:"none", borderRadius:8, padding: small ? "5px 12px" : "8px 16px", fontSize: small ? 12 : 13, fontWeight:600, cursor:"pointer" }}>
      {children}
    </button>
  );
};

const CheckRow = ({ label, checked, onChange }) => (
  <label style={{ display:"flex", alignItems:"center", gap:8, cursor:"pointer", padding:"5px 0" }}>
    <div style={{ width:16, height:16, borderRadius:4, border: checked ? "none" : "1px solid #2a2b3d", background: checked ? "#9ece6a" : "#13141e", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
      {checked && <span style={{ color:"#13141e", fontSize:11, fontWeight:900 }}>✓</span>}
    </div>
    <span style={{ fontSize:13, color: checked ? "#9ece6a" : "#c0caf5" }}>{label}</span>
    <input type="checkbox" checked={checked} onChange={onChange} style={{ display:"none" }} />
  </label>
);

// ─── TABS ────────────────────────────────────────────────────────
const TABS = ["대시보드", "학생", "학교 요강", "지원 현황", "합격 후 관리"];

export default function App() {
  const [tab, setTab] = useState("대시보드");
  const [students, setStudents] = useStorage(STUDENTS_KEY, []);
  const [schools, setSchools] = useStorage(SCHOOLS_KEY, []);
  const [apps, setApps] = useStorage(APPLICATIONS_KEY, []);
  const [postItems, setPostItems] = useStorage(POSTCOLLECT_KEY, []);

  return (
    <div style={{ minHeight:"100vh", background:"#13141e", color:"#c0caf5", fontFamily:"'Noto Sans KR', -apple-system, sans-serif" }}>
      {/* Header */}
      <div style={{ borderBottom:"1px solid #1e1f2e", padding:"16px 24px", display:"flex", alignItems:"center", gap:16 }}>
        <div style={{ fontSize:18, fontWeight:800, color:"#c0caf5", letterSpacing:"-0.03em" }}>
          <span style={{ color:"#7aa2f7" }}>♩</span> 유학원 관리 시스템
        </div>
        <div style={{ marginLeft:"auto", display:"flex", gap:6 }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ background: tab===t ? "#1e1f2e" : "none", border: tab===t ? "1px solid #2a2b3d" : "1px solid transparent", borderRadius:8, padding:"6px 14px", color: tab===t ? "#c0caf5" : "#565f89", fontSize:13, fontWeight: tab===t ? 600 : 400, cursor:"pointer" }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding:24 }}>
        {tab === "대시보드" && <Dashboard students={students} schools={schools} apps={apps} postItems={postItems} setTab={setTab} />}
        {tab === "학생"     && <StudentsTab students={students} setStudents={setStudents} schools={schools} apps={apps} setApps={setApps} />}
        {tab === "학교 요강" && <SchoolsTab schools={schools} setSchools={setSchools} />}
        {tab === "지원 현황" && <AppsTab apps={apps} setApps={setApps} students={students} schools={schools} />}
        {tab === "합격 후 관리" && <PostTab postItems={postItems} setPostItems={setPostItems} students={students} schools={schools} />}
      </div>
    </div>
  );
}

// ─── DASHBOARD ───────────────────────────────────────────────────
function Dashboard({ students, schools, apps, postItems, setTab }) {
  const today = new Date();
  const upcoming = [...apps, ...postItems]
    .filter(i => i.deadline && !i.done)
    .map(i => ({ ...i, daysLeft: Math.ceil((new Date(i.deadline) - today) / 86400000) }))
    .filter(i => i.daysLeft >= 0 && i.daysLeft <= 30)
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 8);

  const statuses = STUDENT_STATUSES.reduce((acc, s) => { acc[s] = students.filter(x => x.status === s).length; return acc; }, {});
  const urgentApps = apps.filter(a => ["인터뷰 요청", "추가 서류"].includes(a.emailCat));

  return (
    <div>
      <div style={{ fontSize:22, fontWeight:800, marginBottom:4, color:"#c0caf5" }}>대시보드</div>
      <div style={{ fontSize:13, color:"#565f89", marginBottom:24 }}>전체 현황 한눈에 보기</div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:12, marginBottom:24 }}>
        {[
          { label:"전체 학생", value: students.length, color:"#7aa2f7" },
          { label:"지원 중", value: students.filter(s=>s.status==="지원 중").length, color:"#73daca" },
          { label:"합격", value: students.filter(s=>s.status==="합격").length, color:"#9ece6a" },
          { label:"관리 학교 수", value: schools.length, color:"#e0af68" },
        ].map(s => (
          <div key={s.label} style={{ background:"#1a1b26", border:"1px solid #2a2b3d", borderRadius:12, padding:"16px 20px" }}>
            <div style={{ fontSize:28, fontWeight:800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize:12, color:"#565f89", marginTop:4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        {/* 데드라인 임박 */}
        <div style={{ background:"#1a1b26", border:"1px solid #2a2b3d", borderRadius:12, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:700, marginBottom:16, color:"#c0caf5" }}>데드라인 임박 (30일 이내)</div>
          {upcoming.length === 0
            ? <div style={{ fontSize:13, color:"#565f89" }}>임박한 데드라인 없음</div>
            : upcoming.map(i => {
              const urgent = i.daysLeft <= 7;
              return (
                <div key={i.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid #1e1f2e" }}>
                  <div>
                    <div style={{ fontSize:13, color:"#c0caf5" }}>{i.title || i.item}</div>
                    <div style={{ fontSize:11, color:"#565f89" }}>{i.studentId ? students.find(s=>s.id===i.studentId)?.name || "" : ""}</div>
                  </div>
                  <Pill label={`D-${i.daysLeft}`} style={{ background: urgent ? "#2b1e1e" : "#1e2b1e", color: urgent ? "#f7768e" : "#9ece6a" }} />
                </div>
              );
            })
          }
        </div>

        {/* 주의 요망 이메일 */}
        <div style={{ background:"#1a1b26", border:"1px solid #2a2b3d", borderRadius:12, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:700, marginBottom:16, color:"#c0caf5" }}>주의 요망 — 미처리 이메일</div>
          {urgentApps.length === 0
            ? <div style={{ fontSize:13, color:"#565f89" }}>없음</div>
            : urgentApps.map(a => {
              const student = students.find(s=>s.id===a.studentId);
              const school = schools.find(s=>s.id===a.schoolId);
              return (
                <div key={a.id} style={{ padding:"8px 0", borderBottom:"1px solid #1e1f2e" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:3 }}>
                    <span style={{ fontSize:13, color:"#c0caf5", fontWeight:600 }}>{student?.name}</span>
                    <span style={{ fontSize:11, color:"#565f89" }}>— {school?.name}</span>
                    <Pill label={a.emailCat} style={{ background:"#2b261a", color: EMAIL_CAT_COLORS[a.emailCat] || "#c0caf5", marginLeft:"auto" }} />
                  </div>
                  {a.emailSummary && <div style={{ fontSize:12, color:"#565f89" }}>{a.emailSummary}</div>}
                </div>
              );
            })
          }
        </div>

        {/* 학생 상태 분포 */}
        <div style={{ background:"#1a1b26", border:"1px solid #2a2b3d", borderRadius:12, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:700, marginBottom:16, color:"#c0caf5" }}>학생 상태 분포</div>
          {STUDENT_STATUSES.map(s => {
            const c = statuses[s] || 0;
            const pct = students.length ? Math.round(c/students.length*100) : 0;
            const col = STATUS_COLORS[s];
            return (
              <div key={s} style={{ marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:4 }}>
                  <span style={{ color: col.text }}>{s}</span>
                  <span style={{ color:"#565f89" }}>{c}명</span>
                </div>
                <div style={{ height:4, background:"#1e1f2e", borderRadius:2 }}>
                  <div style={{ height:4, width:`${pct}%`, background: col.text, borderRadius:2, transition:"width 0.3s" }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* 빠른 액션 */}
        <div style={{ background:"#1a1b26", border:"1px solid #2a2b3d", borderRadius:12, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:700, marginBottom:16, color:"#c0caf5" }}>빠른 이동</div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {[
              { label:"새 학생 추가 →", tab:"학생" },
              { label:"학교 요강 추가 →", tab:"학교 요강" },
              { label:"지원 현황 업데이트 →", tab:"지원 현황" },
              { label:"합격 후 할일 추가 →", tab:"합격 후 관리" },
            ].map(a => (
              <button key={a.tab} onClick={() => setTab(a.tab)} style={{ background:"#1e1f2e", border:"1px solid #2a2b3d", borderRadius:8, padding:"10px 14px", color:"#7aa2f7", fontSize:13, fontWeight:600, cursor:"pointer", textAlign:"left" }}>
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── STUDENTS ────────────────────────────────────────────────────
function StudentsTab({ students, setStudents, schools, apps, setApps }) {
  const [modal, setModal] = useState(null); // null | "add" | student obj
  const [form, setForm] = useState({});
  const [detail, setDetail] = useState(null);

  const openAdd = () => { setForm({}); setModal("add"); };
  const openEdit = (s) => { setForm({...s}); setModal(s); };

  const save = () => {
    if (!form.name) return;
    if (modal === "add") {
      setStudents([...students, { id: genId(), ...form, status: form.status || "지원 준비" }]);
    } else {
      setStudents(students.map(s => s.id === form.id ? form : s));
    }
    setModal(null);
  };

  const del = (id) => {
    if (!confirm("삭제할까요?")) return;
    setStudents(students.filter(s => s.id !== id));
    setApps(apps.filter(a => a.studentId !== id));
  };

  const studentApps = detail ? apps.filter(a => a.studentId === detail.id) : [];

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <div style={{ fontSize:20, fontWeight:800, color:"#c0caf5" }}>학생 관리</div>
          <div style={{ fontSize:13, color:"#565f89" }}>총 {students.length}명</div>
        </div>
        <Btn onClick={openAdd}>+ 학생 추가</Btn>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(280px, 1fr))", gap:12 }}>
        {students.map(s => {
          const sc = STATUS_COLORS[s.status] || STATUS_COLORS["지원 준비"];
          const appCount = apps.filter(a => a.studentId === s.id).length;
          return (
            <div key={s.id} style={{ background:"#1a1b26", border:"1px solid #2a2b3d", borderRadius:12, padding:18, cursor:"pointer" }} onClick={() => setDetail(s)}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                <div>
                  <div style={{ fontSize:16, fontWeight:700, color:"#c0caf5" }}>{s.name}</div>
                  <div style={{ fontSize:12, color:"#565f89", marginTop:2 }}>{s.major} · {s.country}</div>
                </div>
                <Pill label={s.status || "지원 준비"} style={{ background: sc.bg, color: sc.text, border:`1px solid ${sc.border}` }} />
              </div>
              <div style={{ fontSize:12, color:"#565f89" }}>영어점수: {s.englishScore || "미입력"}</div>
              <div style={{ fontSize:12, color:"#565f89" }}>지원 학교: {appCount}개교</div>
              {s.gmail && <div style={{ fontSize:11, color:"#2a2b3d", background:"#1e1f2e", borderRadius:6, padding:"3px 8px", marginTop:8, width:"fit-content" }}>{s.gmail}</div>}
              <div style={{ display:"flex", gap:6, marginTop:12 }} onClick={e => e.stopPropagation()}>
                <Btn small onClick={() => openEdit(s)} variant="secondary">수정</Btn>
                <Btn small onClick={() => del(s.id)} variant="danger">삭제</Btn>
              </div>
            </div>
          );
        })}
        {students.length === 0 && <div style={{ color:"#565f89", fontSize:13 }}>학생을 추가해주세요.</div>}
      </div>

      {/* 학생 상세 모달 */}
      {detail && (
        <Modal title={`${detail.name} — 지원 현황`} onClose={() => setDetail(null)}>
          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:13, color:"#565f89" }}>{detail.major} · {detail.country} · {detail.englishScore}</div>
          </div>
          {studentApps.length === 0
            ? <div style={{ color:"#565f89", fontSize:13 }}>지원 현황 없음</div>
            : studentApps.map(a => {
              const school = schools.find(sc => sc.id === a.schoolId);
              const sc = APP_STATUS_COLORS[a.appStatus] || APP_STATUS_COLORS["준비 중"];
              return (
                <div key={a.id} style={{ background:"#13141e", borderRadius:8, padding:12, marginBottom:8 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontWeight:600, fontSize:13 }}>{school?.name || "학교 미지정"}</span>
                    <Pill label={a.appStatus || "준비 중"} style={{ background: sc.bg, color: sc.text }} />
                  </div>
                  {a.emailSummary && <div style={{ fontSize:12, color:"#565f89", marginTop:6 }}>{a.emailSummary}</div>}
                  {a.interviewDate && <div style={{ fontSize:12, color:"#e0af68", marginTop:4 }}>인터뷰: {a.interviewDate}</div>}
                </div>
              );
            })
          }
        </Modal>
      )}

      {/* 추가/수정 모달 */}
      {modal && modal !== null && (
        <Modal title={modal === "add" ? "학생 추가" : "학생 수정"} onClose={() => setModal(null)}>
          <Input label="이름" value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})} placeholder="홍길동" />
          <Select label="전공" options={MAJORS} value={form.major||""} onChange={e=>setForm({...form,major:e.target.value})} />
          <Select label="목표 국가" options={COUNTRIES} value={form.country||""} onChange={e=>setForm({...form,country:e.target.value})} />
          <Input label="영어점수" value={form.englishScore||""} onChange={e=>setForm({...form,englishScore:e.target.value})} placeholder="TOEFL 105 / IELTS 7.5" />
          <Input label="Gmail 계정 (Make.com 연동용)" value={form.gmail||""} onChange={e=>setForm({...form,gmail:e.target.value})} placeholder="student@gmail.com" />
          <Select label="상태" options={STUDENT_STATUSES} value={form.status||""} onChange={e=>setForm({...form,status:e.target.value})} />
          <Textarea label="메모" value={form.memo||""} onChange={e=>setForm({...form,memo:e.target.value})} />
          <div style={{ display:"flex", gap:8, justifyContent:"flex-end", marginTop:8 }}>
            <Btn variant="secondary" onClick={() => setModal(null)}>취소</Btn>
            <Btn onClick={save}>저장</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── SCHOOLS ─────────────────────────────────────────────────────
function SchoolsTab({ schools, setSchools }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [docsSelected, setDocsSelected] = useState([]);

  const openAdd = () => { setForm({}); setDocsSelected([]); setModal("add"); };
  const openEdit = (s) => { setForm({...s}); setDocsSelected(s.docs||[]); setModal(s); };

  const save = () => {
    if (!form.name) return;
    const data = { ...form, docs: docsSelected };
    if (modal === "add") setSchools([...schools, { id: genId(), ...data }]);
    else setSchools(schools.map(s => s.id === data.id ? data : s));
    setModal(null);
  };

  const del = (id) => { if (confirm("삭제?")) setSchools(schools.filter(s => s.id !== id)); };

  const toggleDoc = (d) => setDocsSelected(prev => prev.includes(d) ? prev.filter(x=>x!==d) : [...prev, d]);

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <div style={{ fontSize:20, fontWeight:800, color:"#c0caf5" }}>학교 요강 DB</div>
          <div style={{ fontSize:13, color:"#565f89" }}>{schools.length}개 학교 등록됨</div>
        </div>
        <Btn onClick={openAdd}>+ 학교 추가</Btn>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(300px, 1fr))", gap:12 }}>
        {schools.map(s => (
          <div key={s.id} style={{ background:"#1a1b26", border:"1px solid #2a2b3d", borderRadius:12, padding:18 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
              <div>
                <div style={{ fontSize:15, fontWeight:700, color:"#c0caf5" }}>{s.name}</div>
                <div style={{ fontSize:12, color:"#565f89" }}>{s.country}</div>
              </div>
              <Pill label={s.audition || "미정"} style={{ background:"#2b261a", color:"#e0af68" }} />
            </div>
            <div style={{ fontSize:12, color:"#565f89", marginBottom:6 }}>영어점수: {s.englishScore || "미입력"}</div>
            {s.deadline && <div style={{ fontSize:12, color:"#7aa2f7" }}>지원 마감: {s.deadline}</div>}
            {s.docs && s.docs.length > 0 && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:4, marginTop:8 }}>
                {s.docs.map(d => <Pill key={d} label={d} style={{ background:"#1e2535", color:"#7aa2f7" }} />)}
              </div>
            )}
            {s.portalUrl && <div style={{ fontSize:11, color:"#565f89", marginTop:8, wordBreak:"break-all" }}>포털: {s.portalUrl}</div>}
            <div style={{ display:"flex", gap:6, marginTop:12 }}>
              <Btn small onClick={() => openEdit(s)} variant="secondary">수정</Btn>
              <Btn small onClick={() => del(s.id)} variant="danger">삭제</Btn>
            </div>
          </div>
        ))}
        {schools.length === 0 && <div style={{ color:"#565f89", fontSize:13 }}>학교를 추가해주세요.</div>}
      </div>

      {modal && (
        <Modal title={modal === "add" ? "학교 추가" : "학교 수정"} onClose={() => setModal(null)}>
          <Input label="학교명" value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Juilliard School" />
          <Select label="국가" options={["미국","영국"]} value={form.country||""} onChange={e=>setForm({...form,country:e.target.value})} />
          <Input label="영어점수 요구" value={form.englishScore||""} onChange={e=>setForm({...form,englishScore:e.target.value})} placeholder="TOEFL 100 / IELTS 7.0" />
          <Select label="오디션 방식" options={AUDITION_TYPES} value={form.audition||""} onChange={e=>setForm({...form,audition:e.target.value})} />
          <div style={{ marginBottom:14 }}>
            <div style={{ fontSize:11, fontWeight:600, color:"#565f89", marginBottom:8, textTransform:"uppercase", letterSpacing:"0.05em" }}>요구 서류</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
              {DOCS.map(d => (
                <button key={d} onClick={() => toggleDoc(d)} style={{ background: docsSelected.includes(d) ? "#1e2535" : "#13141e", border:`1px solid ${docsSelected.includes(d) ? "#3b4f7a" : "#2a2b3d"}`, borderRadius:6, padding:"4px 10px", color: docsSelected.includes(d) ? "#7aa2f7" : "#565f89", fontSize:12, cursor:"pointer" }}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <Input label="지원 마감일" type="date" value={form.deadline||""} onChange={e=>setForm({...form,deadline:e.target.value})} />
          <Input label="오디션 마감일" type="date" value={form.auditionDeadline||""} onChange={e=>setForm({...form,auditionDeadline:e.target.value})} />
          <Input label="학교 포털 URL" value={form.portalUrl||""} onChange={e=>setForm({...form,portalUrl:e.target.value})} placeholder="https://apply.school.edu" />
          <Input label="요강 페이지 URL (변경 감지용)" value={form.requirementsUrl||""} onChange={e=>setForm({...form,requirementsUrl:e.target.value})} />
          <Textarea label="메모 / 변경 이력" value={form.notes||""} onChange={e=>setForm({...form,notes:e.target.value})} />
          <div style={{ display:"flex", gap:8, justifyContent:"flex-end", marginTop:8 }}>
            <Btn variant="secondary" onClick={() => setModal(null)}>취소</Btn>
            <Btn onClick={save}>저장</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── APPLICATIONS ────────────────────────────────────────────────
function AppsTab({ apps, setApps, students, schools }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [filterStudent, setFilterStudent] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const openAdd = () => { setForm({}); setModal("add"); };
  const openEdit = (a) => { setForm({...a}); setModal(a); };

  const save = () => {
    if (!form.studentId || !form.schoolId) return;
    if (modal === "add") setApps([...apps, { id: genId(), ...form }]);
    else setApps(apps.map(a => a.id === form.id ? form : a));
    setModal(null);
  };

  const del = (id) => { if (confirm("삭제?")) setApps(apps.filter(a => a.id !== id)); };

  const filtered = apps
    .filter(a => !filterStudent || a.studentId === filterStudent)
    .filter(a => !filterStatus || a.appStatus === filterStatus);

  const DOCS_CHECK = ["에세이", "추천서", "포트폴리오", "오디션"];

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <div style={{ fontSize:20, fontWeight:800, color:"#c0caf5" }}>지원 현황</div>
          <div style={{ fontSize:13, color:"#565f89" }}>총 {apps.length}건</div>
        </div>
        <Btn onClick={openAdd}>+ 지원 추가</Btn>
      </div>

      <div style={{ display:"flex", gap:10, marginBottom:16 }}>
        <select value={filterStudent} onChange={e=>setFilterStudent(e.target.value)} style={{ background:"#1a1b26", border:"1px solid #2a2b3d", borderRadius:8, padding:"7px 12px", color:"#c0caf5", fontSize:13 }}>
          <option value="">전체 학생</option>
          {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} style={{ background:"#1a1b26", border:"1px solid #2a2b3d", borderRadius:8, padding:"7px 12px", color:"#c0caf5", fontSize:13 }}>
          <option value="">전체 상태</option>
          {APP_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {filtered.map(a => {
          const student = students.find(s => s.id === a.studentId);
          const school = schools.find(s => s.id === a.schoolId);
          const sc = APP_STATUS_COLORS[a.appStatus] || APP_STATUS_COLORS["준비 중"];
          const checks = DOCS_CHECK.filter(d => a["check_"+d]);
          const missing = DOCS_CHECK.filter(d => !a["check_"+d]);
          return (
            <div key={a.id} style={{ background:"#1a1b26", border:"1px solid #2a2b3d", borderRadius:12, padding:16 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ fontSize:15, fontWeight:700, color:"#c0caf5" }}>{student?.name || "??"}</span>
                  <span style={{ color:"#565f89", fontSize:13 }}>→</span>
                  <span style={{ fontSize:14, fontWeight:600, color:"#7aa2f7" }}>{school?.name || "학교 미지정"}</span>
                </div>
                <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                  <Pill label={a.appStatus || "준비 중"} style={{ background: sc.bg, color: sc.text }} />
                  {a.emailCat && <Pill label={a.emailCat} style={{ background:"#1e1f2e", color: EMAIL_CAT_COLORS[a.emailCat]||"#c0caf5" }} />}
                </div>
              </div>

              <div style={{ display:"flex", gap:16, fontSize:12 }}>
                <div>
                  <span style={{ color:"#565f89" }}>완료: </span>
                  {checks.length > 0 ? checks.map(d => <Pill key={d} label={d} style={{ background:"#1e2b1a", color:"#9ece6a", marginRight:3 }} />) : <span style={{ color:"#565f89" }}>없음</span>}
                </div>
                <div>
                  <span style={{ color:"#565f89" }}>미완료: </span>
                  {missing.length > 0 ? missing.map(d => <Pill key={d} label={d} style={{ background:"#2b1e1e", color:"#f7768e", marginRight:3 }} />) : <span style={{ color:"#9ece6a" }}>모두 완료</span>}
                </div>
              </div>

              {a.portalMissing && <div style={{ fontSize:12, background:"#2b1e1e", borderRadius:6, padding:"5px 10px", marginTop:8, color:"#f7768e" }}>포털 missing: {a.portalMissing}</div>}
              {a.emailSummary && <div style={{ fontSize:12, color:"#565f89", marginTop:6 }}>이메일: {a.emailSummary}</div>}
              {a.interviewDate && <div style={{ fontSize:12, color:"#e0af68", marginTop:4 }}>인터뷰 날짜: {a.interviewDate}</div>}

              <div style={{ display:"flex", gap:6, marginTop:10 }}>
                <Btn small onClick={() => openEdit(a)} variant="secondary">수정</Btn>
                <Btn small onClick={() => del(a.id)} variant="danger">삭제</Btn>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && <div style={{ color:"#565f89", fontSize:13 }}>지원 현황이 없습니다.</div>}
      </div>

      {modal && (
        <Modal title={modal === "add" ? "지원 추가" : "지원 현황 수정"} onClose={() => setModal(null)}>
          <Select label="학생" options={students.map(s=>s.name)} value={students.find(s=>s.id===form.studentId)?.name||""} onChange={e=>setForm({...form,studentId:students.find(s=>s.name===e.target.value)?.id||""})} />
          <Select label="학교" options={schools.map(s=>s.name)} value={schools.find(s=>s.id===form.schoolId)?.name||""} onChange={e=>setForm({...form,schoolId:schools.find(s=>s.name===e.target.value)?.id||""})} />
          <Select label="지원 상태" options={APP_STATUSES} value={form.appStatus||""} onChange={e=>setForm({...form,appStatus:e.target.value})} />
          <div style={{ marginBottom:14 }}>
            <div style={{ fontSize:11, fontWeight:600, color:"#565f89", marginBottom:8, textTransform:"uppercase", letterSpacing:"0.05em" }}>서류 완료 여부</div>
            {DOCS_CHECK.map(d => <CheckRow key={d} label={d} checked={!!form["check_"+d]} onChange={e=>setForm({...form,["check_"+d]:e.target.checked})} />)}
          </div>
          <Input label="포털 Missing 사항" value={form.portalMissing||""} onChange={e=>setForm({...form,portalMissing:e.target.value})} placeholder="포털 직접 확인 후 입력" />
          <Select label="이메일 카테고리 (Make.com 자동 입력)" options={EMAIL_CATS} value={form.emailCat||""} onChange={e=>setForm({...form,emailCat:e.target.value})} />
          <Textarea label="이메일 요약 (AI 자동 입력)" value={form.emailSummary||""} onChange={e=>setForm({...form,emailSummary:e.target.value})} />
          <Input label="인터뷰 날짜" type="date" value={form.interviewDate||""} onChange={e=>setForm({...form,interviewDate:e.target.value})} />
          <div style={{ display:"flex", gap:8, justifyContent:"flex-end", marginTop:8 }}>
            <Btn variant="secondary" onClick={() => setModal(null)}>취소</Btn>
            <Btn onClick={save}>저장</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── POST-ACCEPTANCE ──────────────────────────────────────────────
function PostTab({ postItems, setPostItems, students, schools }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [filterStudent, setFilterStudent] = useState("");

  const openAdd = () => { setForm({}); setModal("add"); };
  const openEdit = (i) => { setForm({...i}); setModal(i); };

  const save = () => {
    if (!form.item || !form.studentId) return;
    if (modal === "add") setPostItems([...postItems, { id: genId(), ...form, done: false }]);
    else setPostItems(postItems.map(i => i.id === form.id ? form : i));
    setModal(null);
  };

  const toggle = (id) => setPostItems(postItems.map(i => i.id === id ? {...i, done: !i.done} : i));
  const del = (id) => { if (confirm("삭제?")) setPostItems(postItems.filter(i => i.id !== id)); };

  const today = new Date();
  const filtered = postItems.filter(i => !filterStudent || i.studentId === filterStudent);
  const pending = filtered.filter(i => !i.done);
  const done = filtered.filter(i => i.done);

  const daysLeft = (deadline) => {
    if (!deadline) return null;
    return Math.ceil((new Date(deadline) - today) / 86400000);
  };

  const renderItem = (i) => {
    const student = students.find(s => s.id === i.studentId);
    const school = schools.find(s => s.id === i.schoolId);
    const dl = daysLeft(i.deadline);
    const urgent = dl !== null && dl <= 7 && dl >= 0;
    const overdue = dl !== null && dl < 0;
    return (
      <div key={i.id} style={{ background:"#1a1b26", border:`1px solid ${i.done ? "#2a2b3d" : urgent||overdue ? "#5a2a2a" : "#2a2b3d"}`, borderRadius:10, padding:14, opacity: i.done ? 0.5 : 1 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div onClick={() => toggle(i.id)} style={{ width:18, height:18, borderRadius:4, border: i.done ? "none" : "1px solid #2a2b3d", background: i.done ? "#9ece6a" : "#13141e", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0 }}>
            {i.done && <span style={{ color:"#13141e", fontSize:11, fontWeight:900 }}>✓</span>}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:13, fontWeight:600, color: i.done ? "#565f89" : "#c0caf5", textDecoration: i.done ? "line-through" : "none" }}>{i.item}</div>
            <div style={{ fontSize:11, color:"#565f89" }}>{student?.name} {school ? `— ${school.name}` : ""}</div>
          </div>
          <div style={{ display:"flex", gap:6, alignItems:"center" }}>
            {i.category && <Pill label={i.category} style={{ background:"#1e1f2e", color:"#bb9af7" }} />}
            {dl !== null && !i.done && (
              <Pill label={overdue ? `D+${Math.abs(dl)}` : `D-${dl}`} style={{ background: overdue ? "#2b1e1e" : urgent ? "#2b261a" : "#1e2b1e", color: overdue ? "#f7768e" : urgent ? "#e0af68" : "#9ece6a" }} />
            )}
          </div>
          <div style={{ display:"flex", gap:4 }}>
            <Btn small onClick={() => openEdit(i)} variant="secondary">수정</Btn>
            <Btn small onClick={() => del(i.id)} variant="danger">삭제</Btn>
          </div>
        </div>
        {i.notes && <div style={{ fontSize:12, color:"#565f89", marginTop:8, paddingLeft:28 }}>{i.notes}</div>}
      </div>
    );
  };

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <div style={{ fontSize:20, fontWeight:800, color:"#c0caf5" }}>합격 후 관리</div>
          <div style={{ fontSize:13, color:"#565f89" }}>출국 전까지 할 일 추적</div>
        </div>
        <Btn onClick={openAdd}>+ 항목 추가</Btn>
      </div>

      <select value={filterStudent} onChange={e=>setFilterStudent(e.target.value)} style={{ background:"#1a1b26", border:"1px solid #2a2b3d", borderRadius:8, padding:"7px 12px", color:"#c0caf5", fontSize:13, marginBottom:16 }}>
        <option value="">전체 학생</option>
        {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>

      <div style={{ marginBottom:8, fontSize:12, fontWeight:700, color:"#565f89", textTransform:"uppercase", letterSpacing:"0.08em" }}>미완료 ({pending.length})</div>
      <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:24 }}>
        {pending.length === 0 ? <div style={{ fontSize:13, color:"#565f89" }}>없음</div> : pending.map(renderItem)}
      </div>

      {done.length > 0 && <>
        <div style={{ marginBottom:8, fontSize:12, fontWeight:700, color:"#565f89", textTransform:"uppercase", letterSpacing:"0.08em" }}>완료 ({done.length})</div>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>{done.map(renderItem)}</div>
      </>}

      {modal && (
        <Modal title={modal === "add" ? "항목 추가" : "항목 수정"} onClose={() => setModal(null)}>
          <Input label="항목명" value={form.item||""} onChange={e=>setForm({...form,item:e.target.value})} placeholder="I-20 수령, 입학금 납부 등" />
          <Select label="학생" options={students.map(s=>s.name)} value={students.find(s=>s.id===form.studentId)?.name||""} onChange={e=>setForm({...form,studentId:students.find(s=>s.name===e.target.value)?.id||""})} />
          <Select label="학교 (선택)" options={schools.map(s=>s.name)} value={schools.find(s=>s.id===form.schoolId)?.name||""} onChange={e=>setForm({...form,schoolId:schools.find(s=>s.name===e.target.value)?.id||""})} />
          <Select label="카테고리" options={POST_CATS} value={form.category||""} onChange={e=>setForm({...form,category:e.target.value})} />
          <Input label="마감일" type="date" value={form.deadline||""} onChange={e=>setForm({...form,deadline:e.target.value})} />
          <Textarea label="메모" value={form.notes||""} onChange={e=>setForm({...form,notes:e.target.value})} />
          <div style={{ display:"flex", gap:8, justifyContent:"flex-end", marginTop:8 }}>
            <Btn variant="secondary" onClick={() => setModal(null)}>취소</Btn>
            <Btn onClick={save}>저장</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
