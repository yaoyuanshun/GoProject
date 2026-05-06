'use client';

import { useState, useEffect, useRef } from "react";
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export enum TransformType {
  TRANSFORM_TYPE_UNSPECIFIED = 0,
  UPPERCASE = 1,
  LOWERCASE = 2,
  CAPITALIZE = 3,
  Title_Case = 4,
  aLtErNaTiNg_CaSe = 5,
  iNVERT_cASE = 6,
  Sentence_case = 7,
  REVERSE = 8,
  DUPLICATE = 9,
  REPEAT = 10,
  REMOVE_SPACES = 11,
  REMOVE_EXTRA_SPACES = 12,
  TRIM = 13,
  UNWRAP_LINES = 14,
  URL_ENCODE = 15,
  URL_DECODE = 16,
  BASE64_ENCODE = 17,
  BASE64_DECODE = 18,
  HTML_ENCODE = 19,
  HTML_DECODE = 20,
  ROT13 = 21,
  NUMBERS_TO_WORDS = 22,
  WORDS_TO_NUMBERS = 23,
  leetspeak = 24,
  SORT_LINES_ASC = 25,
  SORT_LINES_DESC = 26,
  SHUFFLE_LINES = 27,
  WORD_COUNT = 28,
  LINE_COUNT = 29,
  CHARACTER_COUNT = 30,
  ROTATE_CHARACTERS = 31,
  PAD_CENTER = 32,
  PAD_LEFT = 33,
  PAD_RIGHT = 34,
}

const transformOptions = [
  { category: "📝 大小写转换", options: [
    { value: TransformType.UPPERCASE, label: "全部大写" },
    { value: TransformType.LOWERCASE, label: "全部小写" },
    { value: TransformType.CAPITALIZE, label: "首字母大写" },
    { value: TransformType.Title_Case, label: "标题格式" },
    { value: TransformType.aLtErNaTiNg_CaSe, label: "间隔大小写" },
    { value: TransformType.iNVERT_cASE, label: "反转大小写" },
    { value: TransformType.Sentence_case, label: "句首大写" },
  ]},
  { category: "🔄 反转与重复", options: [
    { value: TransformType.REVERSE, label: "反转文本" },
    { value: TransformType.DUPLICATE, label: "文本加倍" },
    { value: TransformType.REPEAT, label: "重复3次" },
  ]},
  { category: "✂️ 空格处理", options: [
    { value: TransformType.REMOVE_SPACES, label: "移除所有空格" },
    { value: TransformType.REMOVE_EXTRA_SPACES, label: "规范化空格" },
    { value: TransformType.TRIM, label: "去除首尾空格" },
    { value: TransformType.UNWRAP_LINES, label: "合并行" },
  ]},
  { category: "🔣 编码转换", options: [
    { value: TransformType.URL_ENCODE, label: "URL 编码" },
    { value: TransformType.URL_DECODE, label: "URL 解码" },
    { value: TransformType.BASE64_ENCODE, label: "Base64 编码" },
    { value: TransformType.BASE64_DECODE, label: "Base64 解码" },
    { value: TransformType.HTML_ENCODE, label: "HTML 编码" },
    { value: TransformType.HTML_DECODE, label: "HTML 解码" },
    { value: TransformType.ROT13, label: "ROT13 加密" },
  ]},
  { category: "🎮 特殊格式", options: [
    { value: TransformType.NUMBERS_TO_WORDS, label: "数字转英文" },
    { value: TransformType.leetspeak, label: "黑客语" },
  ]},
  { category: "📋 行操作", options: [
    { value: TransformType.SORT_LINES_ASC, label: "行升序排序" },
    { value: TransformType.SORT_LINES_DESC, label: "行降序排序" },
    { value: TransformType.SHUFFLE_LINES, label: "打乱行顺序" },
  ]},
  { category: "📊 统计信息", options: [
    { value: TransformType.WORD_COUNT, label: "单词计数" },
    { value: TransformType.LINE_COUNT, label: "行数统计" },
    { value: TransformType.CHARACTER_COUNT, label: "字符计数" },
  ]},
  { category: "🎨 字符转换", options: [
    { value: TransformType.ROTATE_CHARACTERS, label: "字符旋转" },
    { value: TransformType.PAD_CENTER, label: "居中填充" },
    { value: TransformType.PAD_LEFT, label: "左填充" },
    { value: TransformType.PAD_RIGHT, label: "右填充" },
  ]},
];

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

interface HistoryItem {
  id: string;
  input: string;
  transformType: TransformType;
  transformTypes?: TransformType[];
  result: string;
  name: string;
  pinned: boolean;
  createdAt: number;
  tags?: string[];
}

interface SavedPreset {
  id: string;
  name: string;
  transformTypes: TransformType[];
  createdAt: number;
}

interface UsageStats {
  transformType: TransformType;
  count: number;
}

interface TransformRequest {
  input: string;
  transform_type: TransformType;
}

interface BatchTransformRequest {
  input: string;
  transform_types: TransformType[];
}

interface TransformResponse {
  result: string;
}

interface BatchTransformResponse {
  result: string;
  steps: string[];
}

interface CustomTransformRequest {
  input: string;
  pattern: string;
  replacement: string;
  case_sensitive: boolean;
}

interface CustomTransformResponse {
  result: string;
  replacements: number;
}

async function transformText(input: string, transformType: TransformType): Promise<string> {
  const request: TransformRequest = { input, transform_type: transformType };
  const response = await fetch(`${BASE_URL}/textconverter.TextConverterService/Transform`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
  const data: TransformResponse = await response.json();
  return data.result;
}

async function batchTransformText(input: string, transformTypes: TransformType[]): Promise<{ result: string; steps: string[] }> {
  const request: BatchTransformRequest = { input, transform_types: transformTypes };
  const response = await fetch(`${BASE_URL}/textconverter.TextConverterService/BatchTransform`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
  const data: BatchTransformResponse = await response.json();
  return { result: data.result, steps: data.steps };
}

async function customTransformText(input: string, pattern: string, replacement: string, caseSensitive: boolean): Promise<{ result: string; replacements: number }> {
  const request: CustomTransformRequest = { input, pattern, replacement, case_sensitive: caseSensitive };
  const response = await fetch(`${BASE_URL}/textconverter.TextConverterService/CustomTransform`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
  const data: CustomTransformResponse = await response.json();
  return { result: data.result, replacements: data.replacements };
}

function getTransformLabel(type: TransformType): string {
  for (const category of transformOptions) {
    const option = category.options.find(o => o.value === type);
    if (option) return option.label;
  }
  return "未知操作";
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - timestamp;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "刚刚";
  if (diffMins < 60) return `${diffMins}分钟前`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}小时前`;
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

export default function TextConverter() {
  const [inputText, setInputText] = useState("");
  const [selectedTransform, setSelectedTransform] = useState<TransformType>(TransformType.UPPERCASE);
  const [selectedCategory, setSelectedCategory] = useState(transformOptions[0].category);
  const [result, setResult] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [confirmDialog, setConfirmDialog] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCompare, setShowCompare] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [presets, setPresets] = useState<SavedPreset[]>([]);
  const [showPresetModal, setShowPresetModal] = useState(false);
  const [presetName, setPresetName] = useState("");
  const [selectedBatchTransforms, setSelectedBatchTransforms] = useState<TransformType[]>([]);
  const [showBatchPanel, setShowBatchPanel] = useState(false);
  const [showCustomPanel, setShowCustomPanel] = useState(false);
  const [customPattern, setCustomPattern] = useState("");
  const [customReplacement, setCustomReplacement] = useState("");
  const [customCaseSensitive, setCustomCaseSensitive] = useState(true);
  const [batchSteps, setBatchSteps] = useState<string[]>([]);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [usageStats, setUsageStats] = useState<UsageStats[]>([]);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<"json" | "txt" | "xlsx" | "pdf">("xlsx");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentOptions = transformOptions.find(cat => cat.category === selectedCategory)?.options || [];

  useEffect(() => {
    const savedHistory = localStorage.getItem("textConverterHistory");
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    const savedPresets = localStorage.getItem("textConverterPresets");
    if (savedPresets) setPresets(JSON.parse(savedPresets));
    const savedStats = localStorage.getItem("textConverterStats");
    if (savedStats) setUsageStats(JSON.parse(savedStats));
  }, []);

  useEffect(() => {
    localStorage.setItem("textConverterHistory", JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem("textConverterPresets", JSON.stringify(presets));
  }, [presets]);

  useEffect(() => {
    localStorage.setItem("textConverterStats", JSON.stringify(usageStats));
  }, [usageStats]);

  useEffect(() => {
    if (currentOptions.length > 0 && !currentOptions.find(o => o.value === selectedTransform)) {
      setSelectedTransform(currentOptions[0].value);
    }
  }, [selectedCategory, currentOptions, selectedTransform]);

  const updateUsageStats = (transformType: TransformType) => {
    setUsageStats(prev => {
      const existing = prev.find(s => s.transformType === transformType);
      if (existing) {
        return prev.map(s => s.transformType === transformType ? { ...s, count: s.count + 1 } : s);
      }
      return [...prev, { transformType, count: 1 }];
    });
  };

  const addToHistory = (input: string, transformType: TransformType, resultText: string, transformTypes?: TransformType[]) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      input,
      transformType,
      transformTypes,
      result: resultText,
      name: input.substring(0, 30) + (input.length > 30 ? "..." : ""),
      pinned: false,
      createdAt: Date.now(),
    };
    setHistory(prev => [newItem, ...prev].slice(0, 50));
  };

  const handleSubmit = async () => {
    if (!inputText.trim()) {
      setError("请输入要转换的文本");
      return;
    }
    setIsLoading(true);
    setError("");
    setResult("");
    setBatchSteps([]);
    try {
      const transformed = await transformText(inputText, selectedTransform);
      setResult(transformed);
      addToHistory(inputText, selectedTransform, transformed);
      updateUsageStats(selectedTransform);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const getTransformPriority = (type: TransformType): number => {
    const caseTransforms = [TransformType.CAPITALIZE, TransformType.UPPERCASE, TransformType.LOWERCASE, TransformType.Title_Case, TransformType.aLtErNaTiNg_CaSe, TransformType.iNVERT_cASE, TransformType.Sentence_case];
    const repeatTransforms = [TransformType.REVERSE, TransformType.DUPLICATE, TransformType.REPEAT];
    const spaceTransforms = [TransformType.REMOVE_SPACES, TransformType.REMOVE_EXTRA_SPACES, TransformType.TRIM, TransformType.UNWRAP_LINES];
    const encodeTransforms = [TransformType.URL_ENCODE, TransformType.URL_DECODE, TransformType.BASE64_ENCODE, TransformType.BASE64_DECODE, TransformType.HTML_ENCODE, TransformType.HTML_DECODE, TransformType.ROT13];
    const specialTransforms = [TransformType.NUMBERS_TO_WORDS, TransformType.WORDS_TO_NUMBERS, TransformType.leetspeak];
    const sortTransforms = [TransformType.SORT_LINES_ASC, TransformType.SORT_LINES_DESC, TransformType.SHUFFLE_LINES];
    const padTransforms = [TransformType.ROTATE_CHARACTERS, TransformType.PAD_CENTER, TransformType.PAD_LEFT, TransformType.PAD_RIGHT];

    if (caseTransforms.includes(type)) return 1;
    if (repeatTransforms.includes(type)) return 2;
    if (spaceTransforms.includes(type)) return 3;
    if (sortTransforms.includes(type)) return 4;
    if (padTransforms.includes(type)) return 5;
    if (encodeTransforms.includes(type)) return 6;
    if (specialTransforms.includes(type)) return 7;
    return 8;
  };

  const handleBatchTransform = async () => {
    if (!inputText.trim()) {
      setError("请输入要转换的文本");
      return;
    }
    if (selectedBatchTransforms.length === 0) {
      setError("请选择至少一个转换操作");
      return;
    }
    const sortedTransforms = [...selectedBatchTransforms].sort((a, b) => getTransformPriority(a) - getTransformPriority(b));
    setIsLoading(true);
    setError("");
    setResult("");
    try {
      const { result: transformed, steps } = await batchTransformText(inputText, sortedTransforms);
      setResult(transformed);
      setBatchSteps(steps);
      addToHistory(inputText, sortedTransforms[0], transformed, sortedTransforms);
      sortedTransforms.forEach(t => updateUsageStats(t));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomTransform = async () => {
    if (!inputText.trim()) {
      setError("请输入要转换的文本");
      return;
    }
    if (!customPattern) {
      setError("请输入正则表达式");
      return;
    }
    setIsLoading(true);
    setError("");
    setResult("");
    try {
      const { result: transformed } = await customTransformText(inputText, customPattern, customReplacement, customCaseSensitive);
      setResult(transformed);
      addToHistory(inputText, TransformType.TRANSFORM_TYPE_UNSPECIFIED, transformed);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBatchToggle = (type: TransformType) => {
    setSelectedBatchTransforms(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const savePreset = () => {
    if (!presetName.trim() || selectedBatchTransforms.length === 0) return;
    const newPreset: SavedPreset = {
      id: Date.now().toString(),
      name: presetName.trim(),
      transformTypes: [...selectedBatchTransforms],
      createdAt: Date.now(),
    };
    setPresets(prev => [newPreset, ...prev]);
    setPresetName("");
    setShowPresetModal(false);
  };

  const loadPreset = (preset: SavedPreset) => {
    setSelectedBatchTransforms(preset.transformTypes);
    setShowBatchPanel(true);
    setShowPresetModal(false);
  };

  const deletePreset = (id: string) => {
    setPresets(prev => prev.filter(p => p.id !== id));
  };

  const exportHistory = () => {
    if (exportFormat === "xlsx") {
      const wb = XLSX.utils.book_new();
      
      const wsData = [
        ['序号', '名称', '操作类型', '输入文本', '输出结果', '是否置顶', '创建时间', '标签']
      ];
      
      history.forEach((h, index) => {
        wsData.push([
          index + 1,
          h.name,
          getTransformLabel(h.transformType),
          h.input,
          h.result,
          h.pinned ? '是' : '否',
          new Date(h.createdAt).toLocaleString('zh-CN'),
          h.tags?.join(', ') || ''
        ]);
      });
      
      const ws = XLSX.utils.aoa_to_sheet(wsData);
      
      const colWidths = [
        { wch: 8 },
        { wch: 25 },
        { wch: 15 },
        { wch: 40 },
        { wch: 40 },
        { wch: 10 },
        { wch: 20 },
        { wch: 20 }
      ];
      ws['!cols'] = colWidths;
      
      const lastRow = wsData.length - 1;
      const lastCol = wsData[0].length - 1;
      for (let R = 0; R <= lastRow; ++R) {
        for (let C = 0; C <= lastCol; ++C) {
          const cell = ws[XLSX.utils.encode_cell({ r: R, c: C })];
          if (!cell) continue;
          
          if (R === 0) {
            cell.s = {
              font: { bold: true, color: { rgb: "FFFFFF" }, sz: 12 },
              fill: { fgColor: { rgb: "4F46E5" } },
              alignment: { horizontal: "center", vertical: "center" },
              border: {
                top: { style: "thin", color: { rgb: "6366F1" } },
                bottom: { style: "thin", color: { rgb: "6366F1" } },
                left: { style: "thin", color: { rgb: "6366F1" } },
                right: { style: "thin", color: { rgb: "6366F1" } }
              }
            };
          } else {
            const isAlt = R % 2 === 0;
            cell.s = {
              font: { sz: 11, color: { rgb: "374151" } },
              fill: { fgColor: { rgb: isAlt ? "F9FAFB" : "FFFFFF" } },
              alignment: { vertical: "center", wrapText: true },
              border: {
                top: { style: "thin", color: { rgb: "E5E7EB" } },
                bottom: { style: "thin", color: { rgb: "E5E7EB" } },
                left: { style: "thin", color: { rgb: "E5E7EB" } },
                right: { style: "thin", color: { rgb: "E5E7EB" } }
              }
            };
          }
          
          if (C === 5) {
            cell.s.alignment = { horizontal: "center", vertical: "center" };
          }
        }
      }
      
      XLSX.utils.book_append_sheet(wb, ws, "转换历史");
      
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([wbout], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `text_converter_history_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (exportFormat === "pdf") {
      // 创建一个临时的 HTML 元素来渲染表格
      const tempDiv = document.createElement('div');
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.top = '-9999px';
      tempDiv.style.backgroundColor = 'white';
      tempDiv.style.padding = '30px';
      tempDiv.style.width = '1050px';
      tempDiv.style.fontFamily = 'system-ui, -apple-system, "Microsoft YaHei", "SimHei", sans-serif';
      
      let tableHtml = `
        <div style="margin-bottom: 25px;">
          <h1 style="color: #4F46E5; margin: 0; font-size: 28px; font-weight: bold;">文本转换器 - 历史记录</h1>
          <p style="color: #666; margin: 12px 0 0 0; font-size: 14px;">导出时间: ${new Date().toLocaleString('zh-CN')}</p>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="background-color: #4F46E5; color: white;">
              <th style="border: 1px solid #6366F1; padding: 10px; text-align: center; width: 50px;">序号</th>
              <th style="border: 1px solid #6366F1; padding: 10px; text-align: left; width: 150px;">名称</th>
              <th style="border: 1px solid #6366F1; padding: 10px; text-align: left; width: 100px;">操作类型</th>
              <th style="border: 1px solid #6366F1; padding: 10px; text-align: left; width: 200px;">输入文本</th>
              <th style="border: 1px solid #6366F1; padding: 10px; text-align: left; width: 200px;">输出结果</th>
              <th style="border: 1px solid #6366F1; padding: 10px; text-align: center; width: 70px;">是否置顶</th>
              <th style="border: 1px solid #6366F1; padding: 10px; text-align: left; width: 150px;">创建时间</th>
            </tr>
          </thead>
          <tbody>
      `;
      
      history.forEach((h, index) => {
        const bgColor = index % 2 === 0 ? '#F9FAFB' : 'white';
        tableHtml += `
          <tr style="background-color: ${bgColor};">
            <td style="border: 1px solid #E5E7EB; padding: 10px; text-align: center;">${index + 1}</td>
            <td style="border: 1px solid #E5E7EB; padding: 10px; word-break: break-all;">${h.name}</td>
            <td style="border: 1px solid #E5E7EB; padding: 10px;">${getTransformLabel(h.transformType)}</td>
            <td style="border: 1px solid #E5E7EB; padding: 10px; word-break: break-all;">${h.input}</td>
            <td style="border: 1px solid #E5E7EB; padding: 10px; word-break: break-all;">${h.result}</td>
            <td style="border: 1px solid #E5E7EB; padding: 10px; text-align: center;">${h.pinned ? '是' : '否'}</td>
            <td style="border: 1px solid #E5E7EB; padding: 10px;">${new Date(h.createdAt).toLocaleString('zh-CN')}</td>
          </tr>
        `;
      });
      
      tableHtml += `
          </tbody>
        </table>
        <div style="margin-top: 25px; text-align: center; color: #4F46E5; font-weight: bold; font-size: 14px;">
          共 ${history.length} 条记录
        </div>
      `;
      
      tempDiv.innerHTML = tableHtml;
      document.body.appendChild(tempDiv);
      
      // 使用 html2canvas 转换为图片
      html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false
      }).then(canvas => {
        document.body.removeChild(tempDiv);
        
        const doc = new jsPDF('l', 'mm', 'a4');
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 10;
        
        const imgWidth = pageWidth - margin * 2;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        // 如果内容太长，将图片缩放以适应一页
        const maxHeight = pageHeight - margin * 2;
        let finalHeight = imgHeight;
        let finalWidth = imgWidth;
        
        if (imgHeight > maxHeight) {
          finalHeight = maxHeight;
          finalWidth = (canvas.width * maxHeight) / canvas.height;
        }
        
        doc.addImage(
          canvas.toDataURL('image/png'),
          'PNG',
          margin,
          margin,
          finalWidth,
          finalHeight
        );
        
        doc.save(`text_converter_history_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.pdf`);
      }).catch(err => {
        document.body.removeChild(tempDiv);
        console.error('PDF generation error:', err);
        alert('PDF 生成失败，请重试');
      });
    } else {
      const data = exportFormat === "json"
        ? JSON.stringify(history, null, 2)
        : history.map(h => `[${getTransformLabel(h.transformType)}] ${h.input} => ${h.result}`).join("\n");
      const blob = new Blob([data], { type: exportFormat === "json" ? "application/json" : "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `text_converter_history.${exportFormat}`;
      a.click();
      URL.revokeObjectURL(url);
    }
    setShowExportModal(false);
  };

  const importHistory = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (Array.isArray(data)) {
          setHistory(prev => [...data, ...prev].slice(0, 50));
        }
      } catch {
        setError("导入文件格式错误");
      }
    };
    reader.readAsText(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    if (error) setError("");
  };

  const handlePin = (id: string) => {
    setHistory(prev => prev.map(item => item.id === id ? { ...item, pinned: !item.pinned } : item));
    setActiveMenu(null);
  };

  const handleRename = (id: string) => {
    setRenameId(id);
    const item = history.find(h => h.id === id);
    if (item) setRenameValue(item.name);
    setActiveMenu(null);
  };

  const saveRename = (id: string) => {
    if (renameValue.trim()) {
      setHistory(prev => prev.map(item => item.id === id ? { ...item, name: renameValue.trim() } : item));
    }
    setRenameId(null);
    setRenameValue("");
  };

  const handleDelete = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    setActiveMenu(null);
  };

  const handleHistoryClick = (item: HistoryItem) => {
    setInputText(item.input);
    setResult(item.result);
    setActiveMenu(null);
  };

  const clearHistory = () => {
    setConfirmDialog({
      title: "确认清空",
      message: "确定要清空所有历史记录吗？此操作无法撤销。",
      onConfirm: () => { setHistory([]); setConfirmDialog(null); },
    });
  };

  const sortedHistory = [...history].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return b.createdAt - a.createdAt;
  });

  const filteredHistory = sortedHistory.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.input.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.result.toLowerCase().includes(searchQuery.toLowerCase());
    const matchTags = selectedTags.length === 0 || selectedTags.some(tag => item.tags?.includes(tag));
    return matchSearch && matchTags;
  });

  const pinnedItems = filteredHistory.filter(h => h.pinned);
  const unpinnedItems = filteredHistory.filter(h => !h.pinned);

  const topStats = [...usageStats].sort((a, b) => b.count - a.count).slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* 左侧侧边栏 */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-screen fixed left-0 top-0">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 className="font-semibold text-gray-800">历史记录</h2>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setShowStatsModal(true)} className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="使用统计">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </button>
              <button onClick={() => setShowExportModal(true)} className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="导出/导入">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </button>
              {history.length > 0 && (
                <button onClick={clearHistory} className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="清空">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索历史记录..."
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {filteredHistory.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <p>{searchQuery ? "没有找到匹配的记录" : "暂无转换记录"}</p>
            </div>
          ) : (
            <>
              {pinnedItems.length > 0 && (
                <div className="mb-2">
                  <div className="px-2 py-1 text-xs font-medium text-gray-500 uppercase tracking-wide">已置顶</div>
                  {pinnedItems.map(item => (
                    <div key={item.id} className="relative group">
                      {renameId === item.id ? (
                        <div className="flex items-center gap-2 p-2 bg-indigo-50 rounded-lg">
                          <input type="text" value={renameValue} onChange={(e) => setRenameValue(e.target.value)}
                            className="flex-1 text-sm border border-indigo-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            autoFocus onKeyDown={(e) => e.key === "Enter" && saveRename(item.id)} />
                          <button onClick={() => saveRename(item.id)} className="text-xs bg-indigo-600 text-white px-2 py-1 rounded">保存</button>
                          <button onClick={() => setRenameId(null)} className="text-xs text-gray-500 px-2 py-1">取消</button>
                        </div>
                      ) : (
                        <>
                          <div onClick={() => handleHistoryClick(item)} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                            <div className="flex-shrink-0">
                              <svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M6.207 2.23c-.827-1.311-2.642-1.311-3.469 0l-.61.961c-.827 1.311.163 2.986 1.732 2.986h.003c.157 0 .311-.019.462-.058l1.904-.544-.001 9.56c0 1.105.903 2 2 2s2-.895 2-2v-9.56l1.904.544c.151.039.305.058.462.058h.003c1.569 0 2.559-1.675 1.732-2.986l-.61-.961c-.827-1.311-2.642-1.311-3.469 0l-.61.961-.61-.961z" />
                              </svg>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-gray-800 truncate">{item.name}</div>
                              <div className="text-xs text-gray-500">{getTransformLabel(item.transformType)} · {formatDate(item.createdAt)}</div>
                            </div>
                          </div>
                          <div className={`absolute right-1 top-3 transition-opacity ${activeMenu === item.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                            <div className="relative">
                              <button onClick={(e) => { e.stopPropagation(); const rect = e.currentTarget.getBoundingClientRect(); setMenuPosition({ x: rect.right - 128, y: rect.bottom }); setActiveMenu(activeMenu === item.id ? null : item.id); }}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                              </button>
                              {activeMenu === item.id && (
                                <div className="fixed bg-white rounded-lg shadow-lg border border-gray-200 py-1 w-32 z-[999]" style={{ left: menuPosition.x, top: menuPosition.y }}>
                                  <button onClick={(e) => { e.stopPropagation(); handlePin(item.id); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                    {item.pinned ? "取消置顶" : "置顶"}
                                  </button>
                                  <button onClick={(e) => { e.stopPropagation(); handleRename(item.id); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                    重命名
                                  </button>
                                  <div className="border-t border-gray-100 my-1"></div>
                                  <button onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    删除
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {unpinnedItems.length > 0 && (
                <div>
                  <div className="px-2 py-1 text-xs font-medium text-gray-500 uppercase tracking-wide">最近记录</div>
                  {unpinnedItems.map(item => (
                    <div key={item.id} className="relative group mb-1">
                      {renameId === item.id ? (
                        <div className="flex items-center gap-2 p-2 bg-indigo-50 rounded-lg">
                          <input type="text" value={renameValue} onChange={(e) => setRenameValue(e.target.value)}
                            className="flex-1 text-sm border border-indigo-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            autoFocus onKeyDown={(e) => e.key === "Enter" && saveRename(item.id)} />
                          <button onClick={() => saveRename(item.id)} className="text-xs bg-indigo-600 text-white px-2 py-1 rounded">保存</button>
                          <button onClick={() => setRenameId(null)} className="text-xs text-gray-500 px-2 py-1">取消</button>
                        </div>
                      ) : (
                        <>
                          <div onClick={() => handleHistoryClick(item)} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-gray-800 truncate">{item.name}</div>
                              <div className="text-xs text-gray-500">{getTransformLabel(item.transformType)} · {formatDate(item.createdAt)}</div>
                            </div>
                          </div>
                          <div className={`absolute right-1 top-3 transition-opacity ${activeMenu === item.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                            <div className="relative">
                              <button onClick={(e) => { e.stopPropagation(); const rect = e.currentTarget.getBoundingClientRect(); setMenuPosition({ x: rect.right - 128, y: rect.bottom }); setActiveMenu(activeMenu === item.id ? null : item.id); }}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                              </button>
                              {activeMenu === item.id && (
                                <div className="fixed bg-white rounded-lg shadow-lg border border-gray-200 py-1 w-32 z-[999]" style={{ left: menuPosition.x, top: menuPosition.y }}>
                                  <button onClick={(e) => { e.stopPropagation(); handlePin(item.id); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                    {item.pinned ? "取消置顶" : "置顶"}
                                  </button>
                                  <button onClick={(e) => { e.stopPropagation(); handleRename(item.id); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                    重命名
                                  </button>
                                  <div className="border-t border-gray-100 my-1"></div>
                                  <button onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    删除
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* 右侧主内容区 */}
      <div className="flex-1 ml-80 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-4">
              <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <h1 className="text-xl font-bold text-gray-800">文本转换器</h1>
              <div className="ml-auto flex items-center gap-2">
                <button onClick={() => setShowBatchPanel(!showBatchPanel)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${showBatchPanel ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  批量处理
                </button>
                <button onClick={() => setShowCustomPanel(!showCustomPanel)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${showCustomPanel ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  自定义规则
                </button>
                <button onClick={() => setShowCompare(!showCompare)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${showCompare ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  文本对比
                </button>
              </div>
            </div>

            {/* 输入区域 */}
            <div className="bg-white rounded-xl shadow-md p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  输入文本
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">{inputText.length} 字符</span>
                  {inputText || result ? (
                    <button onClick={() => { setInputText(""); setResult(""); setError(""); setBatchSteps([]); }}
                      className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-red-100 hover:text-red-600 rounded-lg flex items-center gap-1.5 transition-all">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      清空
                    </button>
                  ) : null}
                </div>
              </div>
              <textarea value={inputText} onChange={handleInputChange} placeholder="在这里输入要转换的文本..."
                className="w-full h-24 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all text-gray-700 placeholder-gray-400 text-sm" />
            </div>

            {/* 批量处理面板 */}
            {showBatchPanel && (
              <div className="bg-white rounded-xl shadow-md p-4 mb-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-gray-700">批量转换操作</label>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setShowPresetModal(true); setPresetName(""); }}
                      className="px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-all" disabled={selectedBatchTransforms.length === 0}>
                      保存方案
                    </button>
                    {presets.length > 0 && (
                      <div className="relative" ref={dropdownRef}>
                        <button onClick={() => document.getElementById("presetDropdown")?.classList.toggle("hidden")}
                          className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all">
                          加载方案 ▾
                        </button>
                        <div id="presetDropdown" className="hidden absolute right-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 w-48 z-50">
                          {presets.map(preset => (
                            <div key={preset.id} className="flex items-center justify-between px-3 py-2 hover:bg-gray-50">
                              <button onClick={() => loadPreset(preset)} className="text-sm text-gray-700 flex-1 text-left">{preset.name}</button>
                              <button onClick={() => deletePreset(preset.id)} className="text-red-500 hover:text-red-700 ml-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {transformOptions.map(cat => (
                    <div key={cat.category} className="w-full">
                      <div className="text-xs text-gray-500 mb-1">{cat.category}</div>
                      <div className="flex flex-wrap gap-1">
                        {cat.options.map(option => (
                          <button key={option.value} onClick={() => handleBatchToggle(option.value)}
                            className={`px-2 py-1 rounded text-xs font-medium transition-all ${selectedBatchTransforms.includes(option.value) ? 'bg-indigo-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}>
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={handleBatchTransform} disabled={isLoading || selectedBatchTransforms.length === 0}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold py-2 px-4 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2">
                  {isLoading ? (
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  )}
                  执行批量转换 ({selectedBatchTransforms.length}个操作)
                </button>
              </div>
            )}

            {/* 自定义规则面板 */}
            {showCustomPanel && (
              <div className="bg-white rounded-xl shadow-md p-4 mb-4">
                <label className="text-sm font-medium text-gray-700 mb-3 block">自定义正则替换</label>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">正则表达式</label>
                    <input type="text" value={customPattern} onChange={(e) => setCustomPattern(e.target.value)}
                      placeholder="例如: \d+ 或 [a-z]+"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">替换为</label>
                    <input type="text" value={customReplacement} onChange={(e) => setCustomReplacement(e.target.value)}
                      placeholder="替换文本，支持 $1 $2 等捕获组"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm" />
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="caseSensitive" checked={customCaseSensitive}
                      onChange={(e) => setCustomCaseSensitive(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
                    <label htmlFor="caseSensitive" className="text-sm text-gray-600">区分大小写</label>
                  </div>
                  <button onClick={handleCustomTransform} disabled={isLoading || !customPattern}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold py-2 px-4 rounded-xl shadow-md hover:shadow-lg transition-all">
                    执行替换
                  </button>
                </div>
              </div>
            )}

            {/* 转换操作选择 */}
            {!showBatchPanel && !showCustomPanel && (
              <div className="bg-white rounded-xl shadow-md p-4 mb-4">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2 mb-3">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  选择转换操作
                </label>
                <div className="mb-3">
                  <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm">
                    {transformOptions.map(category => (
                      <option key={category.category} value={category.category}>{category.category}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentOptions.map(option => (
                    <button key={option.value} onClick={() => setSelectedTransform(option.value)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${selectedTransform === option.value ? 'bg-indigo-600 text-white shadow-sm' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}>
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 转换按钮 */}
            {!showBatchPanel && !showCustomPanel && (
              <button onClick={handleSubmit} disabled={isLoading || !inputText.trim()}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold py-3 px-4 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 mb-4">
                {isLoading ? (
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                )}
                执行转换
              </button>
            )}

            {/* 批量转换步骤 */}
            {batchSteps.length > 0 && (
              <div className="bg-white rounded-xl shadow-md p-4 mb-4">
                <label className="text-sm font-medium text-gray-700 mb-2 block">转换步骤</label>
                <div className="space-y-1">
                  {batchSteps.map((step, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-medium">{i + 1}</span>
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 错误信息 */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}

            {/* 结果区域 */}
            {result && (
              <div className="bg-white rounded-xl shadow-md p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-semibold text-gray-800 flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    转换结果
                  </h2>
                  <div className="flex items-center gap-2">
                    <button onClick={() => navigator.clipboard.writeText(result)}
                      className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      复制
                    </button>
                  </div>
                </div>
                {showCompare ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="text-xs text-gray-500 mb-2">输入</div>
                      <p className="text-gray-700 whitespace-pre-wrap break-all text-sm">{inputText}</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3">
                      <div className="text-xs text-gray-500 mb-2">输出</div>
                      <p className="text-gray-700 whitespace-pre-wrap break-all text-sm">{result}</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-3 min-h-[80px] max-h-[240px] overflow-y-auto">
                    <p className="text-gray-700 whitespace-pre-wrap break-all text-sm leading-relaxed">{result}</p>
                  </div>
                )}
                <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                  <span>输入: {inputText.length} 字符</span>
                  <span>输出: {result.length} 字符</span>
                  <span>操作: {getTransformLabel(selectedTransform)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 点击外部关闭菜单 */}
      {activeMenu && (
        <div className="fixed inset-0 z-10 ml-80" onClick={() => setActiveMenu(null)}></div>
      )}

      {/* 自定义确认弹窗 */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                  <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{confirmDialog.title}</h3>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-600">{confirmDialog.message}</p>
            </div>
            <div className="px-6 py-4 bg-gray-50 flex justify-end gap-3">
              <button onClick={() => setConfirmDialog(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">取消</button>
              <button onClick={confirmDialog.onConfirm} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors">确认</button>
            </div>
          </div>
        </div>
      )}

      {/* 使用统计弹窗 */}
      {showStatsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">使用统计</h3>
              <button onClick={() => setShowStatsModal(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 max-h-[400px] overflow-y-auto">
              {topStats.length === 0 ? (
                <p className="text-center text-gray-500">暂无统计数据</p>
              ) : (
                <div className="space-y-3">
                  <div className="text-sm text-gray-600 mb-4">最常用的操作</div>
                  {topStats.map((stat, i) => (
                    <div key={stat.transformType} className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-medium">{i + 1}</span>
                      <span className="flex-1 text-sm text-gray-700">{getTransformLabel(stat.transformType)}</span>
                      <span className="text-sm font-medium text-gray-900">{stat.count}次</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 导出/导入弹窗 */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">导出/导入历史记录</h3>
              <button onClick={() => setShowExportModal(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">导出格式</label>
                <div className="grid grid-cols-4 gap-2">
                  <button onClick={() => setExportFormat("pdf")}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${exportFormat === "pdf" ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    PDF
                  </button>
                  <button onClick={() => setExportFormat("xlsx")}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${exportFormat === "xlsx" ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Excel
                  </button>
                  <button onClick={() => setExportFormat("json")}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${exportFormat === "json" ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    JSON
                  </button>
                  <button onClick={() => setExportFormat("txt")}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${exportFormat === "txt" ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    TXT
                  </button>
                </div>
              </div>
              <button onClick={exportHistory} disabled={history.length === 0}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white font-medium py-2 px-4 rounded-lg transition-all">
                导出历史记录
              </button>
              <div className="border-t border-gray-200 pt-4">
                <label className="text-sm font-medium text-gray-700 mb-2 block">导入历史记录</label>
                <input type="file" accept=".json" onChange={importHistory}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 保存方案弹窗 */}
      {showPresetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">保存转换方案</h3>
              <button onClick={() => setShowPresetModal(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">方案名称</label>
                <input type="text" value={presetName} onChange={(e) => setPresetName(e.target.value)}
                  placeholder="例如: 我的常用转换"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm" />
              </div>
              <div className="text-sm text-gray-500">
                已选择 {selectedBatchTransforms.length} 个操作
              </div>
              <button onClick={savePreset} disabled={!presetName.trim() || selectedBatchTransforms.length === 0}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white font-medium py-2 px-4 rounded-lg transition-all">
                保存方案
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}