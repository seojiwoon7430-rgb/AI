/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';

type JudgmentStatus = '목표달성' | '목표 근접' | '목표미달';

interface CalculationResult {
  monthlyTarget: number;
  currentSales: number;
  additionalContract: number;
  expectedTotal: number;
  status: JudgmentStatus;
  shortfall: number | null;
  achievementRate: number;
}

function formatAmount(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return rounded.toLocaleString('ko-KR', {
    maximumFractionDigits: 2,
  });
}

export default function App() {
  const [monthlyTargetInput, setMonthlyTargetInput] = useState<string>('');
  const [currentSalesInput, setCurrentSalesInput] = useState<string>('');
  const [additionalContractInput, setAdditionalContractInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleCalculate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const rawValues = [
      monthlyTargetInput.trim(),
      currentSalesInput.trim(),
      additionalContractInput.trim(),
    ];

    if (rawValues.some((v) => v === '')) {
      setErrorMessage('값을 입력해주세요');
      setResult(null);
      return;
    }

    const monthlyTarget = Number(rawValues[0]);
    const currentSales = Number(rawValues[1]);
    const additionalContract = Number(rawValues[2]);

    if (
      Number.isNaN(monthlyTarget) ||
      Number.isNaN(currentSales) ||
      Number.isNaN(additionalContract) ||
      monthlyTarget < 0 ||
      currentSales < 0 ||
      additionalContract < 0
    ) {
      setErrorMessage('값을 입력해주세요');
      setResult(null);
      return;
    }

    const expectedTotal = currentSales + additionalContract;

    let status: JudgmentStatus;
    if (expectedTotal >= monthlyTarget) {
      status = '목표달성';
    } else if (expectedTotal >= monthlyTarget * 0.9) {
      status = '목표 근접';
    } else {
      status = '목표미달';
    }

    const shortfall = status === '목표달성' ? null : monthlyTarget - expectedTotal;
    const achievementRate =
      monthlyTarget === 0
        ? expectedTotal > 0
          ? 100
          : 100
        : Math.round((expectedTotal / monthlyTarget) * 1000) / 10;

    setErrorMessage(null);
    setResult({
      monthlyTarget,
      currentSales,
      additionalContract,
      expectedTotal,
      status,
      shortfall,
      achievementRate,
    });
  };

  const handleReset = () => {
    setMonthlyTargetInput('');
    setCurrentSalesInput('');
    setAdditionalContractInput('');
    setErrorMessage(null);
    setResult(null);
  };

  const statusConfig: Record<
    JudgmentStatus,
    {
      containerClass: string;
      textClass: string;
      barClass: string;
      description: string;
      Icon: typeof CheckCircle2;
    }
  > = {
    목표달성: {
      containerClass: 'bg-emerald-50 border-emerald-200',
      textClass: 'text-emerald-800',
      barClass: 'bg-emerald-600',
      description: '예상 총매출이 월 목표 매출 이상으로 목표를 달성했습니다.',
      Icon: CheckCircle2,
    },
    '목표 근접': {
      containerClass: 'bg-amber-50 border-amber-200',
      textClass: 'text-amber-800',
      barClass: 'bg-amber-500',
      description: '예상 총매출이 월 목표 매출의 90% 이상으로 목표에 근접했습니다.',
      Icon: AlertTriangle,
    },
    목표미달: {
      containerClass: 'bg-red-50 border-red-200',
      textClass: 'text-red-800',
      barClass: 'bg-red-600',
      description: '예상 총매출이 월 목표 매출의 90% 미만입니다.',
      Icon: AlertCircle,
    },
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 앱 화면 맨 위 제목 줄: 앱 제목+유형(왼쪽) / 제작자 표기(오른쪽 끝) */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap">
            월 목표 매출 달성 판정기(C형)
          </h1>
          <span className="text-sm sm:text-base font-semibold text-slate-700 whitespace-nowrap shrink-0">
            제작자 : 서지운
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 왼쪽: 매출 입력 폼 */}
          <section
            aria-label="매출 입력"
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7"
          >
            <div className="pb-5 mb-6 border-b border-slate-100">
              <h2 className="text-base font-semibold text-slate-900">매출 정보 입력</h2>
              <p className="mt-1 text-sm text-slate-500">
                단위(만원)를 기준으로 세 항목의 금액을 입력하세요.
              </p>
            </div>

            <form onSubmit={handleCalculate} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="monthly-target"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  월 목표 매출
                </label>
                <div className="relative">
                  <input
                    id="monthly-target"
                    type="number"
                    step="any"
                    min="0"
                    inputMode="decimal"
                    placeholder="예: 5000"
                    value={monthlyTargetInput}
                    onChange={(e) => {
                      setMonthlyTargetInput(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="w-full h-11 pl-3.5 pr-14 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono tabular-nums text-sm placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-medium text-slate-500">
                    만원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="current-sales"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  현재 달성 매출
                </label>
                <div className="relative">
                  <input
                    id="current-sales"
                    type="number"
                    step="any"
                    min="0"
                    inputMode="decimal"
                    placeholder="예: 3200"
                    value={currentSalesInput}
                    onChange={(e) => {
                      setCurrentSalesInput(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="w-full h-11 pl-3.5 pr-14 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono tabular-nums text-sm placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-medium text-slate-500">
                    만원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="additional-contract"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  추가 계약 매출
                </label>
                <div className="relative">
                  <input
                    id="additional-contract"
                    type="number"
                    step="any"
                    min="0"
                    inputMode="decimal"
                    placeholder="예: 1400"
                    value={additionalContractInput}
                    onChange={(e) => {
                      setAdditionalContractInput(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="w-full h-11 pl-3.5 pr-14 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono tabular-nums text-sm placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-medium text-slate-500">
                    만원
                  </span>
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 h-11 px-5 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <Calculator className="w-4 h-4" aria-hidden="true" />
                  <span>계산하기</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-11 px-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>초기화</span>
                </button>
              </div>
            </form>
          </section>

          {/* 오른쪽: 판정 결과 및 내역 */}
          <section
            aria-label="판정 결과"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-7"
          >
            <div className="pb-5 mb-6 border-b border-slate-100 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">예상 총매출 및 판정 결과</h2>
                <p className="mt-1 text-sm text-slate-500">
                  현재 달성 매출과 추가 계약 매출을 합산해 목표 달성 여부를 판정합니다.
                </p>
              </div>
            </div>

            {result ? (
              <div className="space-y-6">
                {/* 판정 요약 배너 */}
                {(() => {
                  const cfg = statusConfig[result.status];
                  const StatusIcon = cfg.Icon;
                  return (
                    <div
                      className={`rounded-lg border px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${cfg.containerClass}`}
                    >
                      <div className="flex items-start gap-3">
                        <StatusIcon
                          className={`w-5 h-5 mt-0.5 shrink-0 ${cfg.textClass}`}
                          aria-hidden="true"
                        />
                        <div>
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="text-xs font-medium text-slate-600">판정</span>
                            <span className={`text-xl font-bold tracking-tight ${cfg.textClass}`}>
                              {result.status}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-slate-700">{cfg.description}</p>
                        </div>
                      </div>

                      {result.shortfall !== null && (
                        <div className="sm:text-right shrink-0">
                          <p className={`text-base font-bold tabular-nums ${cfg.textClass}`}>
                            목표까지 {formatAmount(result.shortfall)}만원 부족
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* 예상 총매출 및 달성률 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-4 border-y border-slate-100">
                  <div>
                    <div className="text-xs font-medium text-slate-500">예상 총매출</div>
                    <div className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                      {formatAmount(result.expectedTotal)}
                      <span className="ml-1 text-base font-sans font-semibold text-slate-600">
                        만원
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                      {formatAmount(result.currentSales)} + {formatAmount(result.additionalContract)}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                      <span>목표 대비 달성률</span>
                      <span className="font-mono tabular-nums text-slate-700 font-semibold">
                        {result.achievementRate}%
                      </span>
                    </div>
                    <div className="mt-3 h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          statusConfig[result.status].barClass
                        }`}
                        style={{
                          width: `${Math.min(100, Math.max(0, result.achievementRate))}%`,
                        }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
                      <span>0%</span>
                      <span>근접 기준 90% ({formatAmount(result.monthlyTarget * 0.9)}만원)</span>
                      <span>100%</span>
                    </div>
                  </div>
                </div>

                {/* 상세 내역 */}
                <dl className="divide-y divide-slate-100 text-sm">
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-slate-600">월 목표 매출</dt>
                    <dd className="font-mono tabular-nums font-medium text-slate-900">
                      {formatAmount(result.monthlyTarget)}만원
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-slate-600">현재 달성 매출</dt>
                    <dd className="font-mono tabular-nums font-medium text-slate-900">
                      {formatAmount(result.currentSales)}만원
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-slate-600">추가 계약 매출</dt>
                    <dd className="font-mono tabular-nums font-medium text-slate-900">
                      {formatAmount(result.additionalContract)}만원
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="font-semibold text-slate-900">예상 총매출</dt>
                    <dd className="font-mono tabular-nums font-bold text-slate-900">
                      {formatAmount(result.expectedTotal)}만원
                    </dd>
                  </div>
                  {result.shortfall !== null && (
                    <div className="py-2.5 flex items-center justify-between">
                      <dt className="font-semibold text-slate-900">목표 대비 부족분</dt>
                      <dd className="font-mono tabular-nums font-bold text-red-700">
                        목표까지 {formatAmount(result.shortfall)}만원 부족
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            ) : (
              <div className="py-12 text-center">
                <div className="mx-auto w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 mb-3">
                  <TrendingUp className="w-5 h-5" aria-hidden="true" />
                </div>
                <p className="text-sm font-medium text-slate-800">
                  {errorMessage
                    ? '입력값을 확인한 뒤 다시 계산해주세요.'
                    : '매출 금액을 입력하고 계산하기를 눌러주세요.'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  판정 기준: 목표 100% 이상 목표달성 · 90% 이상 목표 근접 · 90% 미만 목표미달
                </p>
              </div>
            )}

            {/* 판정 기준 안내 */}
            <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-3 gap-4 text-xs text-slate-600">
              <div>
                <span className="font-semibold text-emerald-700">목표달성</span>
                <p className="mt-0.5 text-slate-500">예상 총매출 ≥ 목표 매출</p>
              </div>
              <div>
                <span className="font-semibold text-amber-700">목표 근접</span>
                <p className="mt-0.5 text-slate-500">목표 매출의 90% 이상</p>
              </div>
              <div>
                <span className="font-semibold text-red-700">목표미달</span>
                <p className="mt-0.5 text-slate-500">목표 매출의 90% 미만</p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
