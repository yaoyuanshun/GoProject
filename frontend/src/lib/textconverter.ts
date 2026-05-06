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

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

interface TransformRequest {
  input: string;
  transform_type: TransformType;
}

interface TransformResponse {
  result: string;
}

interface BatchTransformRequest {
  input: string;
  transform_types: TransformType[];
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

export async function transformText(
  input: string,
  transformType: TransformType
): Promise<string> {
  const request: TransformRequest = {
    input,
    transform_type: transformType,
  };

  try {
    const response = await fetch(`${BASE_URL}/textconverter.TextConverterService/Transform`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data: TransformResponse = await response.json();
    return data.result;
  } catch (error) {
    console.error("Transform error:", error);
    throw new Error("Failed to transform text");
  }
}

export async function batchTransformText(
  input: string,
  transformTypes: TransformType[]
): Promise<{ result: string; steps: string[] }> {
  const request: BatchTransformRequest = {
    input,
    transform_types: transformTypes,
  };

  try {
    const response = await fetch(`${BASE_URL}/textconverter.TextConverterService/BatchTransform`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data: BatchTransformResponse = await response.json();
    return { result: data.result, steps: data.steps };
  } catch (error) {
    console.error("Batch transform error:", error);
    throw new Error("Failed to batch transform text");
  }
}

export async function customTransformText(
  input: string,
  pattern: string,
  replacement: string,
  caseSensitive: boolean = true
): Promise<{ result: string; replacements: number }> {
  const request: CustomTransformRequest = {
    input,
    pattern,
    replacement,
    case_sensitive: caseSensitive,
  };

  try {
    const response = await fetch(`${BASE_URL}/textconverter.TextConverterService/CustomTransform`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data: CustomTransformResponse = await response.json();
    return { result: data.result, replacements: data.replacements };
  } catch (error) {
    console.error("Custom transform error:", error);
    throw new Error("Failed to custom transform text");
  }
}