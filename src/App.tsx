/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  X, 
  Signal, 
  Wifi, 
  Battery, 
  ArrowRight,
  BarChart3,
  MousePointer2,
  Phone,
  Heart,
  Info,
  CheckCircle2,
  AlertCircle,
  MinusCircle
} from 'lucide-react';

// --- Types ---

type Step = 'overview' | 'q1' | 'q2' | 'result';

interface Metric {
  label: string;
  value: string | number;
  icon: React.ReactNode;
}

interface Option {
  id: string;
  label: string;
}

// --- Constants ---

const METRICS: Metric[] = [
  { label: '到店顾客', value: 8, icon: <BarChart3 className="w-4 h-4" /> },
  { label: '导航点击', value: 12, icon: <MousePointer2 className="w-4 h-4" /> },
  { label: '电话咨询', value: 6, icon: <Phone className="w-4 h-4" /> },
  { label: '收藏 / 主页访问', value: 18, icon: <Heart className="w-4 h-4" /> },
];

const Q1_OPTIONS: Option[] = [
  { id: 'low', label: '20 元以下' },
  { id: 'mid', label: '20 – 30 元' },
  { id: 'high', label: '30 元以上' },
  { id: 'unsure', label: '不太固定' },
];

const Q2_OPTIONS: Option[] = [
  { id: 'oneoff', label: '来买一次就走，下次很少再见到' },
  { id: 'some', label: '会有一些眼熟的顾客再来，但不算很多' },
  { id: 'loyal', label: '有不少固定会回来的老客' },
  { id: 'dontknow', label: '说不准，我没有特别留意' },
];

// --- Components ---

const PhoneFrame = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="relative mx-auto w-[393px] h-[852px] bg-[#2c2c2e] rounded-[54px] p-[14px] shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.1),inset_0_0_0_4px_rgba(0,0,0,0.55),0_48px_120px_rgba(0,0,0,0.8),0_8px_30px_rgba(0,0,0,0.5)] hidden md:block">
      {/* Volume buttons */}
      <div className="absolute left-[-4px] top-[148px] w-[4px] h-[32px] bg-[#3a3a3c] rounded-l-[3px] shadow-[0_50px_0_#3a3a3c]" />
      {/* Power button */}
      <div className="absolute right-[-4px] top-[202px] w-[4px] h-[72px] bg-[#3a3a3c] rounded-r-[3px]" />
      
      <div className="w-full h-full bg-[#f2f2f7] rounded-[42px] overflow-hidden relative flex flex-col">
        {/* Dynamic Island */}
        <div className="absolute top-[13px] left-1/2 -translate-x-1/2 w-[122px] h-[36px] bg-black rounded-[20px] z-[300] pointer-events-none" />
        {children}
      </div>
    </div>
  );
};

const StatusBar = () => (
  <div className="flex-shrink-0 h-[62px] px-[26px] pt-[18px] flex items-start justify-between z-10">
    <span className="text-[15px] font-semibold text-[#111] tracking-tight">9:41</span>
    <div className="flex items-center gap-1.5 text-[#111]">
      <Signal className="w-4 h-4" />
      <Wifi className="w-4 h-4" />
      <Battery className="w-5 h-5" />
    </div>
  </div>
);

const ProgressBar = ({ current, total }: { current: number, total: number }) => (
  <div className="flex justify-center gap-1.5 mb-3.5">
    {Array.from({ length: total }).map((_, i) => (
      <div 
        key={i}
        className={`h-1.5 rounded-full transition-all duration-300 ${
          i === current ? 'w-5 bg-[#111]' : i < current ? 'w-1.5 bg-[#aaa]' : 'w-1.5 bg-[#e2e2e2]'
        }`}
      />
    ))}
  </div>
);

export default function App() {
  const [step, setStep] = useState<Step>('overview');
  const [q1, setQ1] = useState<string | null>(null);
  const [q2, setQ2] = useState<string | null>(null);
  const [showSupp1, setShowSupp1] = useState(false);
  const [showSupp2, setShowSupp2] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAccordion, setShowAccordion] = useState(false);

  const result = useMemo(() => {
    if (q1 === 'low' && q2 === 'oneoff') {
      return {
        hl: '触达到了人，\n留住人还缺一环',
        badge: '⚠ 谨慎扩预算',
        text: '这轮投放更像是把活动信息送到了附近人面前，但还不足以说明他们会因为产品本身留下来。按现在这套方案继续加预算，风险会比较高。',
        icon: <AlertCircle className="w-4 h-4 text-orange-500" />
      };
    } else if ((q1 === 'mid' || q1 === 'high') && (q2 === 'some' || q2 === 'loyal')) {
      return {
        hl: '结果不算亮眼，\n但信号值得继续看',
        badge: '✓ 有一定信号',
        text: '这轮结果不算特别亮眼，但已经有一些值得继续观察的信号。更适合保留有效素材，再做一轮小范围验证。',
        icon: <CheckCircle2 className="w-4 h-4 text-green-500" />
      };
    } else {
      return {
        hl: '先缩小变量，\n再判断什么在起作用',
        badge: '— 暂不扩量',
        text: '这轮投放暂时还不适合直接扩大预算，但已经提供了一些可以继续判断的信号。更适合先缩小变量，再确认哪一部分真的有效。',
        icon: <MinusCircle className="w-4 h-4 text-gray-500" />
      };
    }
  }, [q1, q2]);

  const handleToResult = () => {
    setIsAnalyzing(true);
    setStep('result');
    setTimeout(() => setIsAnalyzing(false), 1200);
  };

  const screenVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0
    })
  };

  const [direction, setDirection] = useState(1);

  const navigate = (nextStep: Step, dir: number) => {
    setDirection(dir);
    setStep(nextStep);
  };

  return (
    <div className="min-h-screen bg-[#18181b] flex items-center justify-center p-4 md:p-8">
      <div className="flex flex-col items-center gap-4">
        <div className="text-[rgba(255,255,255,0.2)] text-[10px] tracking-[2.5px] uppercase font-semibold mb-2 hidden md:block">
          小商家 AI 投放助手
        </div>

        {/* Mobile View / Phone Frame Wrapper */}
        <div className="w-full md:w-auto h-screen md:h-auto overflow-hidden md:overflow-visible">
          <div className="md:hidden w-full h-full bg-[#f2f2f7] flex flex-col relative">
            <StatusBar />
            <div className="flex-1 overflow-hidden relative">
              <AnimatePresence initial={false} custom={direction}>
                {renderScreen()}
              </AnimatePresence>
            </div>
          </div>

          <PhoneFrame>
            <StatusBar />
            <div className="flex-1 overflow-hidden relative">
              <AnimatePresence initial={false} custom={direction}>
                {renderScreen()}
              </AnimatePresence>
            </div>
          </PhoneFrame>
        </div>

        <div className="text-[rgba(255,255,255,0.12)] text-[10px] tracking-[2px] uppercase mt-4 hidden md:block">
          原型演示 · 不代表最终产品
        </div>
      </div>
    </div>
  );

  function renderScreen() {
    switch (step) {
      case 'overview':
        return (
          <motion.div
            key="overview"
            custom={direction}
            variants={screenVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="absolute inset-0 flex flex-col px-5 pb-8"
          >
            <div className="flex-1 overflow-y-auto no-scrollbar pt-2">
              <div className="text-[11px] font-semibold text-[#888] tracking-[1.5px] uppercase mb-2.5">
                3月第4周 · 投放周报
              </div>
              <h1 className="text-[27px] font-bold text-[#111] leading-tight tracking-tight mb-1.5">
                这周这笔钱，<br />花得怎么样
              </h1>
              <p className="text-[13.5px] text-[#888] leading-relaxed mb-5.5">
                你不用看专业术语，我直接帮你把这次结果看清楚一点。
              </p>

              <div className="bg-[#111] rounded-[16px] p-[22px] pb-[20px] mb-2.5 relative overflow-hidden">
                <div className="absolute -right-7 -bottom-7 w-[120px] h-[120px] rounded-full border-[24px] border-[rgba(255,255,255,0.045)] pointer-events-none" />
                <div className="text-[12px] text-[rgba(255,255,255,0.4)] font-medium mb-2">本周投入</div>
                <div className="flex items-baseline">
                  <span className="text-[54px] font-bold text-white tracking-[-3px] leading-none">2,000</span>
                  <span className="text-[22px] text-[rgba(255,255,255,0.5)] font-normal ml-1">元</span>
                </div>
                <div className="text-[12px] text-[rgba(255,255,255,0.22)] mt-2.5">3月24日 — 3月30日</div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {METRICS.map((m, i) => (
                  <div key={i} className="bg-white border border-[#e2e2e2] rounded-[16px] p-4">
                    <div className="flex items-center gap-2 mb-1.5">
                      <div className="text-[#111] opacity-40">{m.icon}</div>
                      <div className="text-[30px] font-bold text-[#111] tracking-tight leading-none">{m.value}</div>
                    </div>
                    <div className="text-[12px] text-[#888]">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <ProgressBar current={0} total={4} />
              <button 
                onClick={() => navigate('q1', 1)}
                className="w-full h-[54px] bg-[#111] text-white rounded-[12px] text-[16px] font-semibold flex items-center justify-center gap-2 active:opacity-80 transition-opacity"
              >
                结合我的情况，看看值不值 <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        );

      case 'q1':
        return (
          <motion.div
            key="q1"
            custom={direction}
            variants={screenVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="absolute inset-0 flex flex-col"
          >
            <div className="px-5 flex items-center gap-2.5 mb-2">
              <button onClick={() => navigate('overview', -1)} className="w-[34px] h-[34px] bg-white border border-[#e2e2e2] rounded-full flex items-center justify-center active:bg-[#f2f2f7] transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[15px] font-semibold text-[#111]">告诉我你的店</span>
              <span className="ml-auto text-[12px] text-[#888] bg-white border border-[#e2e2e2] px-2.5 py-0.5 rounded-full font-medium">1 / 2</span>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-2">
              <div className="text-[11px] font-semibold text-[#888] tracking-[1.5px] uppercase mb-2">问题 1</div>
              <h2 className="text-[25px] font-bold text-[#111] leading-tight tracking-tight mb-6">
                顾客大多一次<br />会花多少钱？
              </h2>

              <div className="grid grid-cols-2 gap-2 mb-3.5">
                {Q1_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setQ1(opt.id)}
                    className={`flex flex-col items-start gap-2 p-3.5 rounded-[12px] border-[1.5px] text-left transition-all min-h-[76px] ${
                      q1 === opt.id ? 'bg-[#111] border-[#111] text-white' : 'bg-white border-[#e2e2e2] text-[#3d3d3d]'
                    }`}
                  >
                    <div className={`w-[18px] h-[18px] rounded-full border-[1.5px] flex items-center justify-center transition-all ${
                      q1 === opt.id ? 'border-[rgba(255,255,255,0.3)]' : 'border-[#e2e2e2] bg-white'
                    }`}>
                      {q1 === opt.id && <div className="w-[7px] h-[7px] rounded-full bg-white" />}
                    </div>
                    <span className="text-[14px] leading-tight">{opt.label}</span>
                  </button>
                ))}
              </div>

              <button 
                onClick={() => setShowSupp1(!showSupp1)}
                className={`flex items-center gap-1.5 text-[13px] font-medium transition-colors py-2 ${showSupp1 ? 'text-[#3d3d3d]' : 'text-[#888]'}`}
              >
                <div className={`w-5 h-5 rounded-full border-[1.5px] flex items-center justify-center text-[15px] font-light transition-all ${
                  showSupp1 ? 'bg-[#3d3d3d] border-[#3d3d3d] text-white rotate-45' : 'border-current'
                }`}>+</div>
                <span>选项描述不准确？补充实际情况</span>
              </button>
              
              <div className={`overflow-hidden transition-all duration-300 ${showSupp1 ? 'max-h-[120px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <textarea 
                  placeholder="比如：工作日和周末差别很大，不同品类单价不一样……"
                  className="w-full mt-2 p-3.5 bg-white border-[1.5px] border-[#e2e2e2] rounded-[12px] text-[13.5px] text-[#111] resize-none h-[84px] outline-none focus:border-[#111] placeholder:text-[#bbb]"
                />
              </div>
            </div>

            <div className="px-5 pb-8">
              <ProgressBar current={1} total={4} />
              <button 
                disabled={!q1}
                onClick={() => navigate('q2', 1)}
                className={`w-full h-[54px] rounded-[12px] text-[16px] font-semibold flex items-center justify-center gap-2 transition-all ${
                  q1 ? 'bg-[#111] text-white active:opacity-80' : 'bg-[#e2e2e2] text-[#bbb] cursor-not-allowed'
                }`}
              >
                下一题 <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        );

      case 'q2':
        return (
          <motion.div
            key="q2"
            custom={direction}
            variants={screenVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="absolute inset-0 flex flex-col"
          >
            <div className="px-5 flex items-center gap-2.5 mb-2">
              <button onClick={() => navigate('q1', -1)} className="w-[34px] h-[34px] bg-white border border-[#e2e2e2] rounded-full flex items-center justify-center active:bg-[#f2f2f7] transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[15px] font-semibold text-[#111]">告诉我你的店</span>
              <span className="ml-auto text-[12px] text-[#888] bg-white border border-[#e2e2e2] px-2.5 py-0.5 rounded-full font-medium">2 / 2</span>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-2">
              <div className="text-[11px] font-semibold text-[#888] tracking-[1.5px] uppercase mb-2">问题 2</div>
              <h2 className="text-[25px] font-bold text-[#111] leading-tight tracking-tight mb-6">
                这一周，你更常<br />看到哪种情况？
              </h2>

              <div className="flex flex-col gap-2 mb-3.5">
                {Q2_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setQ2(opt.id)}
                    className={`flex items-center gap-2.5 p-3.5 rounded-[12px] border-[1.5px] text-left transition-all ${
                      q2 === opt.id ? 'bg-[#111] border-[#111] text-white' : 'bg-white border-[#e2e2e2] text-[#3d3d3d]'
                    }`}
                  >
                    <div className={`w-[18px] h-[18px] rounded-full border-[1.5px] flex items-center justify-center transition-all flex-shrink-0 ${
                      q2 === opt.id ? 'border-[rgba(255,255,255,0.3)]' : 'border-[#e2e2e2] bg-white'
                    }`}>
                      {q2 === opt.id && <div className="w-[7px] h-[7px] rounded-full bg-white" />}
                    </div>
                    <span className="text-[14px] leading-tight">{opt.label}</span>
                  </button>
                ))}
              </div>

              <button 
                onClick={() => setShowSupp2(!showSupp2)}
                className={`flex items-center gap-1.5 text-[13px] font-medium transition-colors py-2 ${showSupp2 ? 'text-[#3d3d3d]' : 'text-[#888]'}`}
              >
                <div className={`w-5 h-5 rounded-full border-[1.5px] flex items-center justify-center text-[15px] font-light transition-all ${
                  showSupp2 ? 'bg-[#3d3d3d] border-[#3d3d3d] text-white rotate-45' : 'border-current'
                }`}>+</div>
                <span>选项描述不准确？补充实际情况</span>
              </button>
              
              <div className={`overflow-hidden transition-all duration-300 ${showSupp2 ? 'max-h-[120px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <textarea 
                  placeholder="比如：有的品类老客多，新品基本都是新客……"
                  className="w-full mt-2 p-3.5 bg-white border-[1.5px] border-[#e2e2e2] rounded-[12px] text-[13.5px] text-[#111] resize-none h-[84px] outline-none focus:border-[#111] placeholder:text-[#bbb]"
                />
              </div>
            </div>

            <div className="px-5 pb-8">
              <ProgressBar current={2} total={4} />
              <button 
                disabled={!q2}
                onClick={handleToResult}
                className={`w-full h-[54px] rounded-[12px] text-[16px] font-semibold flex items-center justify-center gap-2 transition-all ${
                  q2 ? 'bg-[#111] text-white active:opacity-80' : 'bg-[#e2e2e2] text-[#bbb] cursor-not-allowed'
                }`}
              >
                生成本周解读 <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        );

      case 'result':
        return (
          <motion.div
            key="result"
            custom={direction}
            variants={screenVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="absolute inset-0 flex flex-col"
          >
            <div className="px-5 flex items-center gap-2.5 mb-2">
              <button onClick={() => navigate('q2', -1)} className="w-[34px] h-[34px] bg-white border border-[#e2e2e2] rounded-full flex items-center justify-center active:bg-[#f2f2f7] transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[15px] font-semibold text-[#111]">本周解读</span>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-2">
              <div className="mb-4">
                <div className="text-[11px] font-semibold text-[#888] tracking-[1.5px] uppercase mb-2 flex items-center gap-1.5">
                  <span className="bg-[#111] text-white text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wider">AI</span>
                  综合判断
                </div>
                <div className="text-[24px] font-bold text-[#111] leading-tight tracking-tight min-h-[66px]">
                  {isAnalyzing ? (
                    <div className="space-y-2">
                      <div className="h-[13px] bg-[#e2e2e2] rounded-md w-[68%] animate-pulse" />
                      <div className="h-[13px] bg-[#e2e2e2] rounded-md w-[52%] animate-pulse" />
                    </div>
                  ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      {result.hl.split('\n').map((line, i) => <div key={i}>{line}</div>)}
                    </motion.div>
                  )}
                </div>
              </div>

              <div className="bg-white border border-[#e2e2e2] rounded-[16px] p-5 relative overflow-hidden mb-2.5">
                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#111]" />
                
                {isAnalyzing ? (
                  <div className="space-y-2.5">
                    <div className="h-4 bg-[#f2f2f7] rounded w-20 mb-3 animate-pulse" />
                    <div className="h-[13px] bg-[#e2e2e2] rounded-md animate-pulse" />
                    <div className="h-[13px] bg-[#e2e2e2] rounded-md animate-pulse" />
                    <div className="h-[13px] bg-[#e2e2e2] rounded-md w-[82%] animate-pulse" />
                  </div>
                ) : (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3d3d3d] bg-[#f2f2f7] rounded-md px-2 py-0.5 mb-3">
                      {result.icon}
                      {result.badge}
                    </div>
                    <p className="text-[14.5px] text-[#3d3d3d] leading-relaxed">
                      {result.text}
                    </p>
                  </motion.div>
                )}
              </div>

              <div className="bg-white border border-[#e2e2e2] rounded-[16px] overflow-hidden mb-2.5">
                <button 
                  onClick={() => setShowAccordion(!showAccordion)}
                  className="w-full p-4 flex items-center justify-between text-[13.5px] font-medium text-[#111] gap-3"
                >
                  <span>为什么不建议直接加预算？</span>
                  <ChevronRight className={`w-4 h-4 text-[#888] transition-transform duration-300 ${showAccordion ? 'rotate-90' : ''}`} />
                </button>
                <div className={`overflow-hidden transition-all duration-300 ${showAccordion ? 'max-h-[280px]' : 'max-h-0'}`}>
                  <div className="border-t border-[#e2e2e2] p-4.5">
                    <ul className="space-y-3">
                      {[
                        '第一轮有效，并不代表预算放大后还会持续有效',
                        '继续放大可能出现边际效果递减',
                        '同一批附近用户看太多次，反应会变弱',
                        '更稳的做法是先确认：到底是素材、时段，还是人群在起作用'
                      ].map((item, i) => (
                        <li key={i} className="flex gap-2.5 text-[13px] text-[#3d3d3d] leading-relaxed">
                          <div className="w-1 h-1 rounded-full bg-[#888] shrink-0 mt-2" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="text-[11px] font-semibold text-[#888] tracking-[1.5px] uppercase mb-2.5 pt-0.5">下一步，你可以</div>
              <div className="space-y-2">
                {[
                  '保留这套素材，继续小范围验证',
                  '换一个卖点再试',
                  '先暂停，等下周活动上线后再投'
                ].map((step, i) => (
                  <button 
                    key={i}
                    className="w-full bg-white border-[1.5px] border-[#e2e2e2] rounded-[12px] p-4 flex items-center justify-between gap-3 text-[14px] text-[#3d3d3d] text-left leading-tight active:bg-[#f2f2f7] transition-all"
                  >
                    <span>{step}</span>
                    <ChevronRight className="w-4 h-4 text-[#e2e2e2] shrink-0" />
                  </button>
                ))}
              </div>
              <div className="h-5" />
            </div>

            <div className="px-5 pb-8">
              <ProgressBar current={3} total={4} />
            </div>
          </motion.div>
        );
    }
  }
}
