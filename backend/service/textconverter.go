package service

import (
	"context"
	"encoding/base64"
	"math/rand"
	"net/url"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"unicode"

	"textconverter/proto"
	"textconverter/proto/protoconnect"

	"github.com/bufbuild/connect-go"
)

type TextConverterService struct{}

func NewTextConverterService() *TextConverterService {
	return &TextConverterService{}
}

func (s *TextConverterService) Transform(
	ctx context.Context,
	req *connect.Request[proto.TransformRequest],
) (*connect.Response[proto.TransformResponse], error) {
	input := req.Msg.GetInput()
	transformType := req.Msg.GetTransformType()

	var result string
	switch transformType {
	case proto.TransformType_UPPERCASE:
		result = strings.ToUpper(input)
	case proto.TransformType_LOWERCASE:
		result = strings.ToLower(input)
	case proto.TransformType_CAPITALIZE:
		result = capitalizeString(input)
	case proto.TransformType_Title_Case:
		result = titleCase(input)
	case proto.TransformType_aLtErNaTiNg_CaSe:
		result = alternatingCase(input)
	case proto.TransformType_iNVERT_cASE:
		result = invertCase(input)
	case proto.TransformType_Sentence_case:
		result = sentenceCase(input)
	case proto.TransformType_REVERSE:
		result = reverseString(input)
	case proto.TransformType_DUPLICATE:
		result = duplicateText(input)
	case proto.TransformType_REPEAT:
		result = repeatText(input)
	case proto.TransformType_REMOVE_SPACES:
		result = removeAllSpaces(input)
	case proto.TransformType_REMOVE_EXTRA_SPACES:
		result = removeExtraSpaces(input)
	case proto.TransformType_TRIM:
		result = strings.TrimSpace(input)
	case proto.TransformType_UNWRAP_LINES:
		result = unwrapLines(input)
	case proto.TransformType_URL_ENCODE:
		result = urlEncode(input)
	case proto.TransformType_URL_DECODE:
		result = urlDecode(input)
	case proto.TransformType_BASE64_ENCODE:
		result = base64Encode(input)
	case proto.TransformType_BASE64_DECODE:
		result = base64Decode(input)
	case proto.TransformType_HTML_ENCODE:
		result = htmlEncode(input)
	case proto.TransformType_HTML_DECODE:
		result = htmlDecode(input)
	case proto.TransformType_ROT13:
		result = rot13(input)
	case proto.TransformType_NUMBERS_TO_WORDS:
		result = numbersToWords(input)
	case proto.TransformType_WORDS_TO_NUMBERS:
		result = wordsToNumbers(input)
	case proto.TransformType_leetspeak:
		result = leetspeak(input)
	case proto.TransformType_SORT_LINES_ASC:
		result = sortLinesAsc(input)
	case proto.TransformType_SORT_LINES_DESC:
		result = sortLinesDesc(input)
	case proto.TransformType_SHUFFLE_LINES:
		result = shuffleLines(input)
	case proto.TransformType_WORD_COUNT:
		result = wordCount(input)
	case proto.TransformType_LINE_COUNT:
		result = lineCount(input)
	case proto.TransformType_CHARACTER_COUNT:
		result = characterCount(input)
	case proto.TransformType_ROTATE_CHARACTERS:
		result = rotateCharacters(input, 13)
	case proto.TransformType_PAD_CENTER:
		result = padCenter(input, 80)
	case proto.TransformType_PAD_LEFT:
		result = padLeft(input, 80)
	case proto.TransformType_PAD_RIGHT:
		result = padRight(input, 80)
	default:
		result = input
	}

	return connect.NewResponse(&proto.TransformResponse{Result: result}), nil
}

func reverseString(s string) string {
	runes := []rune(s)
	for i, j := 0, len(runes)-1; i < j; i, j = i+1, j-1 {
		runes[i], runes[j] = runes[j], runes[i]
	}
	return string(runes)
}

func capitalizeString(s string) string {
	if s == "" {
		return s
	}
	runes := []rune(s)
	for i, r := range runes {
		if i == 0 || runes[i-1] == ' ' {
			runes[i] = unicode.ToUpper(r)
		} else {
			runes[i] = unicode.ToLower(r)
		}
	}
	return string(runes)
}

func titleCase(s string) string {
	words := strings.Fields(s)
	for i, word := range words {
		if len(word) > 0 {
			runes := []rune(strings.ToLower(word))
			runes[0] = unicode.ToUpper(runes[0])
			words[i] = string(runes)
		}
	}
	return strings.Join(words, " ")
}

func alternatingCase(s string) string {
	runes := []rune(s)
	for i := range runes {
		if i%2 == 0 {
			runes[i] = unicode.ToUpper(runes[i])
		} else {
			runes[i] = unicode.ToLower(runes[i])
		}
	}
	return string(runes)
}

func invertCase(s string) string {
	runes := []rune(s)
	for i, r := range runes {
		if unicode.IsUpper(r) {
			runes[i] = unicode.ToLower(r)
		} else {
			runes[i] = unicode.ToUpper(r)
		}
	}
	return string(runes)
}

func sentenceCase(s string) string {
	runes := []rune(strings.ToLower(s))
	for i, r := range runes {
		if i == 0 || (i >= 2 && runes[i-1] == ' ' && (runes[i-2] == '.' || runes[i-2] == '!' || runes[i-2] == '?')) {
			runes[i] = unicode.ToUpper(r)
		}
	}
	return string(runes)
}

func duplicateText(s string) string {
	return s + s
}

func repeatText(s string) string {
	return strings.Repeat(s, 3)
}

func removeAllSpaces(s string) string {
	return strings.ReplaceAll(s, " ", "")
}

func removeExtraSpaces(s string) string {
	space := regexp.MustCompile(`\s+`)
	return strings.TrimSpace(space.ReplaceAllString(s, " "))
}

func unwrapLines(s string) string {
	lines := strings.Split(s, "\n")
	result := make([]string, 0, len(lines))
	for _, line := range lines {
		trimmed := strings.TrimSpace(line)
		if trimmed != "" {
			result = append(result, trimmed)
		}
	}
	return strings.Join(result, " ")
}

func urlEncode(s string) string {
	return url.QueryEscape(s)
}

func urlDecode(s string) string {
	result, _ := url.QueryUnescape(s)
	return result
}

func base64Encode(s string) string {
	return base64.StdEncoding.EncodeToString([]byte(s))
}

func base64Decode(s string) string {
	result, err := base64.StdEncoding.DecodeString(s)
	if err != nil {
		return s
	}
	return string(result)
}

func htmlEncode(s string) string {
	var builder strings.Builder
	for _, r := range s {
		switch r {
		case '<':
			builder.WriteString("&lt;")
		case '>':
			builder.WriteString("&gt;")
		case '&':
			builder.WriteString("&amp;")
		case '"':
			builder.WriteString("&quot;")
		case '\'':
			builder.WriteString("&#39;")
		default:
			builder.WriteRune(r)
		}
	}
	return builder.String()
}

func htmlDecode(s string) string {
	s = strings.ReplaceAll(s, "&lt;", "<")
	s = strings.ReplaceAll(s, "&gt;", ">")
	s = strings.ReplaceAll(s, "&amp;", "&")
	s = strings.ReplaceAll(s, "&quot;", "\"")
	s = strings.ReplaceAll(s, "&#39;", "'")
	return s
}

func rot13(s string) string {
	var builder strings.Builder
	for _, r := range s {
		if r >= 'a' && r <= 'z' {
			builder.WriteRune('a' + (r-'a'+13)%26)
		} else if r >= 'A' && r <= 'Z' {
			builder.WriteRune('A' + (r-'A'+13)%26)
		} else {
			builder.WriteRune(r)
		}
	}
	return builder.String()
}

func numbersToWords(s string) string {
	re := regexp.MustCompile(`-?\d+`)
	matches := re.FindAllString(s, -1)
	if len(matches) == 0 {
		return s
	}
	var parts []string
	for _, match := range matches {
		n, err := strconv.Atoi(match)
		if err != nil {
			continue
		}
		parts = append(parts, intToWords(n))
	}
	if len(parts) == 0 {
		return s
	}
	return strings.Join(parts, " ")
}

func intToWords(n int) string {
	if n == 0 {
		return "zero"
	}
	if n < 0 {
		return "negative " + intToWords(-n)
	}

	var parts []string

	if n >= 1000000000 {
		parts = append(parts, intToWords(n/1000000000), "billion")
		n %= 1000000000
	}
	if n >= 1000000 {
		parts = append(parts, intToWords(n/1000000), "million")
		n %= 1000000
	}
	if n >= 1000 {
		parts = append(parts, intToWords(n/1000), "thousand")
		n %= 1000
	}
	if n >= 100 {
		parts = append(parts, intToWords(n/100), "hundred")
		n %= 100
	}

	ones := []string{"", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
		"ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"}
	tens := []string{"", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"}

	if n >= 20 {
		parts = append(parts, tens[n/10])
		if n%10 > 0 {
			parts = append(parts, ones[n%10])
		}
	} else if n > 0 {
		parts = append(parts, ones[n])
	}

	return strings.Join(parts, " ")
}

func leetspeak(s string) string {
	s = strings.ToLower(s)
	replacements := map[rune]string{
		'a': "4", 'e': "3", 'i': "1", 'o': "0", 's': "5", 't': "7",
	}
	var builder strings.Builder
	for _, r := range s {
		if replacement, ok := replacements[r]; ok {
			builder.WriteString(replacement)
		} else {
			builder.WriteRune(r)
		}
	}
	return builder.String()
}

var wordsToNumbersMap = map[string]int{
	"zero": 0, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9,
	"ten": 10, "eleven": 11, "twelve": 12, "thirteen": 13, "fourteen": 14, "fifteen": 15, "sixteen": 16, "seventeen": 17, "eighteen": 18, "nineteen": 19,
	"twenty": 20, "thirty": 30, "forty": 40, "fifty": 50, "sixty": 60, "seventy": 70, "eighty": 80, "ninety": 90,
	"hundred": 100, "thousand": 1000, "million": 1000000, "billion": 1000000000,
}

func wordsToNumbers(s string) string {
	s = strings.ToLower(s)
	s = strings.ReplaceAll(s, "-", " ")
	words := strings.Fields(s)

	total := 0
	current := 0

	for _, word := range words {
		if val, ok := wordsToNumbersMap[word]; ok {
			if val == 100 {
				current *= 100
			} else if val >= 1000 {
				current *= val
				total += current
				current = 0
			} else {
				current += val
			}
		}
	}

	total += current
	return strconv.Itoa(total)
}

func sortLinesAsc(s string) string {
	lines := strings.Split(s, "\n")
	for i := range lines {
		lines[i] = strings.TrimSpace(lines[i])
	}
	sort.Strings(lines)
	return strings.Join(lines, "\n")
}

func sortLinesDesc(s string) string {
	lines := strings.Split(s, "\n")
	for i := range lines {
		lines[i] = strings.TrimSpace(lines[i])
	}
	sort.Strings(lines)
	for i, j := 0, len(lines)-1; i < j; i, j = i+1, j-1 {
		lines[i], lines[j] = lines[j], lines[i]
	}
	return strings.Join(lines, "\n")
}

func shuffleLines(s string) string {
	lines := strings.Split(s, "\n")
	rand.Shuffle(len(lines), func(i, j int) {
		lines[i], lines[j] = lines[j], lines[i]
	})
	return strings.Join(lines, "\n")
}

func wordCount(s string) string {
	words := strings.Fields(s)
	return "Word count: " + strconv.Itoa(len(words))
}

func lineCount(s string) string {
	if s == "" {
		return "Line count: 0"
	}
	lines := strings.Split(s, "\n")
	return "Line count: " + strconv.Itoa(len(lines))
}

func characterCount(s string) string {
	return "Character count: " + strconv.Itoa(len(s))
}

func rotateCharacters(s string, n int) string {
	runes := []rune(s)
	for i, r := range runes {
		if r >= 'a' && r <= 'z' {
			runes[i] = 'a' + (r-'a'+rune(n))%26
		} else if r >= 'A' && r <= 'Z' {
			runes[i] = 'A' + (r-'A'+rune(n))%26
		}
	}
	return string(runes)
}

func padCenter(s string, width int) string {
	if len(s) >= width {
		return s
	}
	padding := width - len(s)
	leftPad := padding / 2
	rightPad := padding - leftPad
	return strings.Repeat(" ", leftPad) + s + strings.Repeat(" ", rightPad)
}

func padLeft(s string, width int) string {
	if len(s) >= width {
		return s
	}
	return strings.Repeat(" ", width-len(s)) + s
}

func padRight(s string, width int) string {
	if len(s) >= width {
		return s
	}
	return s + strings.Repeat(" ", width-len(s))
}

func (s *TextConverterService) BatchTransform(
	ctx context.Context,
	req *connect.Request[proto.BatchTransformRequest],
) (*connect.Response[proto.BatchTransformResponse], error) {
	input := req.Msg.GetInput()
	transformTypes := req.Msg.GetTransformTypes()

	var result string = input
	var steps []string

	for _, transformType := range transformTypes {
		switch transformType {
		case proto.TransformType_UPPERCASE:
			result = strings.ToUpper(result)
			steps = append(steps, "转换为大写")
		case proto.TransformType_LOWERCASE:
			result = strings.ToLower(result)
			steps = append(steps, "转换为小写")
		case proto.TransformType_CAPITALIZE:
			result = capitalizeString(result)
			steps = append(steps, "首字母大写")
		case proto.TransformType_Title_Case:
			result = titleCase(result)
			steps = append(steps, "标题格式")
		case proto.TransformType_aLtErNaTiNg_CaSe:
			result = alternatingCase(result)
			steps = append(steps, "间隔大小写")
		case proto.TransformType_iNVERT_cASE:
			result = invertCase(result)
			steps = append(steps, "反转大小写")
		case proto.TransformType_Sentence_case:
			result = sentenceCase(result)
			steps = append(steps, "句首大写")
		case proto.TransformType_REVERSE:
			result = reverseString(result)
			steps = append(steps, "反转文本")
		case proto.TransformType_DUPLICATE:
			result = duplicateText(result)
			steps = append(steps, "文本加倍")
		case proto.TransformType_REPEAT:
			result = repeatText(result)
			steps = append(steps, "重复3次")
		case proto.TransformType_REMOVE_SPACES:
			result = removeAllSpaces(result)
			steps = append(steps, "移除空格")
		case proto.TransformType_REMOVE_EXTRA_SPACES:
			result = removeExtraSpaces(result)
			steps = append(steps, "规范化空格")
		case proto.TransformType_TRIM:
			result = strings.TrimSpace(result)
			steps = append(steps, "去除首尾空格")
		case proto.TransformType_UNWRAP_LINES:
			result = unwrapLines(result)
			steps = append(steps, "合并行")
		case proto.TransformType_URL_ENCODE:
			result = urlEncode(result)
			steps = append(steps, "URL编码")
		case proto.TransformType_URL_DECODE:
			result = urlDecode(result)
			steps = append(steps, "URL解码")
		case proto.TransformType_BASE64_ENCODE:
			result = base64Encode(result)
			steps = append(steps, "Base64编码")
		case proto.TransformType_BASE64_DECODE:
			result = base64Decode(result)
			steps = append(steps, "Base64解码")
		case proto.TransformType_HTML_ENCODE:
			result = htmlEncode(result)
			steps = append(steps, "HTML编码")
		case proto.TransformType_HTML_DECODE:
			result = htmlDecode(result)
			steps = append(steps, "HTML解码")
		case proto.TransformType_ROT13:
			result = rot13(result)
			steps = append(steps, "ROT13加密")
		case proto.TransformType_NUMBERS_TO_WORDS:
			result = numbersToWords(result)
			steps = append(steps, "数字转英文")
		case proto.TransformType_leetspeak:
			result = leetspeak(result)
			steps = append(steps, "黑客语转换")
		case proto.TransformType_SORT_LINES_ASC:
			result = sortLinesAsc(result)
			steps = append(steps, "行升序排序")
		case proto.TransformType_SORT_LINES_DESC:
			result = sortLinesDesc(result)
			steps = append(steps, "行降序排序")
		case proto.TransformType_SHUFFLE_LINES:
			result = shuffleLines(result)
			steps = append(steps, "打乱行顺序")
		case proto.TransformType_ROTATE_CHARACTERS:
			result = rotateCharacters(result, 13)
			steps = append(steps, "字符旋转13位")
		case proto.TransformType_PAD_CENTER:
			result = padCenter(result, 80)
			steps = append(steps, "居中填充")
		case proto.TransformType_PAD_LEFT:
			result = padLeft(result, 80)
			steps = append(steps, "左填充")
		case proto.TransformType_PAD_RIGHT:
			result = padRight(result, 80)
			steps = append(steps, "右填充")
		}
	}

	return connect.NewResponse(&proto.BatchTransformResponse{Result: result, Steps: steps}), nil
}

func (s *TextConverterService) CustomTransform(
	ctx context.Context,
	req *connect.Request[proto.CustomTransformRequest],
) (*connect.Response[proto.CustomTransformResponse], error) {
	input := req.Msg.GetInput()
	pattern := req.Msg.GetPattern()
	replacement := req.Msg.GetReplacement()
	caseSensitive := req.Msg.GetCaseSensitive()

	regexPattern := pattern
	if !caseSensitive {
		regexPattern = "(?i)" + pattern
	}

	re, err := regexp.Compile(regexPattern)
	if err != nil {
		return connect.NewResponse(&proto.CustomTransformResponse{Result: input, Replacements: 0}), nil
	}

	matches := re.FindAllStringSubmatch(input, -1)
	count := len(matches)

	result := re.ReplaceAllStringFunc(input, func(str string) string {
		submatch := re.FindStringSubmatch(str)
		if submatch == nil {
			return str
		}
		escaped := false
		var buf strings.Builder
		for i := 0; i < len(replacement); i++ {
			c := replacement[i]
			if escaped {
				if c >= '0' && c <= '9' {
					groupIdx := int(c - '0')
					if groupIdx < len(submatch) {
						buf.WriteString(submatch[groupIdx])
					}
				} else {
					buf.WriteByte(c)
				}
				escaped = false
			} else if c == '$' {
				escaped = true
			} else {
				buf.WriteByte(c)
			}
		}
		return buf.String()
	})

	return connect.NewResponse(&proto.CustomTransformResponse{Result: result, Replacements: int32(count)}), nil
}

var _ protoconnect.TextConverterServiceHandler = (*TextConverterService)(nil)
