package service

import (
	"context"
	"strings"
	"testing"

	"textconverter/proto"

	"github.com/bufbuild/connect-go"
)

func createRequest(input string, transformType proto.TransformType) *connect.Request[proto.TransformRequest] {
	return connect.NewRequest(&proto.TransformRequest{
		Input:         input,
		TransformType: transformType,
	})
}

func TestTransform_Uppercase(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello world", proto.TransformType_UPPERCASE))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "HELLO WORLD" {
		t.Errorf("Expected 'HELLO WORLD', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_Lowercase(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("HELLO WORLD", proto.TransformType_LOWERCASE))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "hello world" {
		t.Errorf("Expected 'hello world', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_Capitalize(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello world", proto.TransformType_CAPITALIZE))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "Hello World" {
		t.Errorf("Expected 'Hello World', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_TitleCase(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello world example", proto.TransformType_Title_Case))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "Hello World Example" {
		t.Errorf("Expected 'Hello World Example', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_AlternatingCase(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello", proto.TransformType_aLtErNaTiNg_CaSe))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "HeLlO" {
		t.Errorf("Expected 'HeLlO', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_InvertCase(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("Hello World", proto.TransformType_iNVERT_cASE))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "hELLO wORLD" {
		t.Errorf("Expected 'hELLO wORLD', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_SentenceCase(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("HELLO WORLD. HOW ARE YOU?", proto.TransformType_Sentence_case))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "Hello world. How are you?" {
		t.Errorf("Expected 'Hello world. How are you?', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_Reverse(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello", proto.TransformType_REVERSE))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "olleh" {
		t.Errorf("Expected 'olleh', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_Duplicate(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello", proto.TransformType_DUPLICATE))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "hellohello" {
		t.Errorf("Expected 'hellohello', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_Repeat(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello", proto.TransformType_REPEAT))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "hellohellohello" {
		t.Errorf("Expected 'hellohellohello', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_RemoveSpaces(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello world", proto.TransformType_REMOVE_SPACES))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "helloworld" {
		t.Errorf("Expected 'helloworld', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_RemoveExtraSpaces(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello    world   test", proto.TransformType_REMOVE_EXTRA_SPACES))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "hello world test" {
		t.Errorf("Expected 'hello world test', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_Trim(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("  hello  ", proto.TransformType_TRIM))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "hello" {
		t.Errorf("Expected 'hello', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_UnwrapLines(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello\nworld\ntest", proto.TransformType_UNWRAP_LINES))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "hello world test" {
		t.Errorf("Expected 'hello world test', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_URLEncode(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello world", proto.TransformType_URL_ENCODE))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "hello+world" && resp.Msg.Result != "hello%20world" {
		t.Errorf("Expected URL encoded string, got '%s'", resp.Msg.Result)
	}
}

func TestTransform_URLDecode(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello+world", proto.TransformType_URL_DECODE))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "hello world" {
		t.Errorf("Expected 'hello world', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_Base64Encode(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello", proto.TransformType_BASE64_ENCODE))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "aGVsbG8=" {
		t.Errorf("Expected 'aGVsbG8=', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_Base64Decode(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("aGVsbG8=", proto.TransformType_BASE64_DECODE))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "hello" {
		t.Errorf("Expected 'hello', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_HtmlEncode(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("<div>Hello</div>", proto.TransformType_HTML_ENCODE))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if !strings.Contains(resp.Msg.Result, "&lt;") || !strings.Contains(resp.Msg.Result, "&gt;") {
		t.Errorf("Expected HTML encoded string with &lt; and &gt;, got '%s'", resp.Msg.Result)
	}
}

func TestTransform_HtmlDecode(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("&lt;div&gt;Hello&lt;/div&gt;", proto.TransformType_HTML_DECODE))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "<div>Hello</div>" {
		t.Errorf("Expected '<div>Hello</div>', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_Rot13(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello", proto.TransformType_ROT13))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "uryyb" {
		t.Errorf("Expected 'uryyb', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_NumbersToWords(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("abc123def", proto.TransformType_NUMBERS_TO_WORDS))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if !strings.Contains(resp.Msg.Result, "one") || !strings.Contains(resp.Msg.Result, "hundred") {
		t.Errorf("Expected numbers converted to words, got '%s'", resp.Msg.Result)
	}
}

func TestTransform_NumbersToWordsMultiple(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("456", proto.TransformType_NUMBERS_TO_WORDS))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "four hundred fifty six" {
		t.Errorf("Expected 'four hundred fifty six', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_WordsToNumbers(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("one hundred twenty three", proto.TransformType_WORDS_TO_NUMBERS))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "123" {
		t.Errorf("Expected '123', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_WordsToNumbersThousand(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("two thousand five hundred", proto.TransformType_WORDS_TO_NUMBERS))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "2500" {
		t.Errorf("Expected '2500', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_Leetspeak(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello", proto.TransformType_leetspeak))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "h3ll0" {
		t.Errorf("Expected 'h3ll0', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_SortLinesAsc(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("banana\napple\ncherry", proto.TransformType_SORT_LINES_ASC))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if !strings.Contains(resp.Msg.Result, "apple") || !strings.Contains(resp.Msg.Result, "banana") || !strings.Contains(resp.Msg.Result, "cherry") {
		t.Errorf("Expected sorted lines, got '%s'", resp.Msg.Result)
	}
}

func TestTransform_WordCount(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello world test", proto.TransformType_WORD_COUNT))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "Word count: 3" {
		t.Errorf("Expected 'Word count: 3', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_LineCount(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("line1\nline2\nline3", proto.TransformType_LINE_COUNT))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "Line count: 3" {
		t.Errorf("Expected 'Line count: 3', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_CharacterCount(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello", proto.TransformType_CHARACTER_COUNT))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "Character count: 5" {
		t.Errorf("Expected 'Character count: 5', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_PadCenter(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hi", proto.TransformType_PAD_CENTER))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if len(resp.Msg.Result) != 80 {
		t.Errorf("Expected padded string of length 80, got length %d", len(resp.Msg.Result))
	}
}

func TestTransform_PadLeft(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hi", proto.TransformType_PAD_LEFT))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if len(resp.Msg.Result) != 80 {
		t.Errorf("Expected padded string of length 80, got length %d", len(resp.Msg.Result))
	}
}

func TestTransform_PadRight(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hi", proto.TransformType_PAD_RIGHT))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if len(resp.Msg.Result) != 80 {
		t.Errorf("Expected padded string of length 80, got length %d", len(resp.Msg.Result))
	}
}

func TestTransform_EmptyString(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("", proto.TransformType_UPPERCASE))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "" {
		t.Errorf("Expected '', got '%s'", resp.Msg.Result)
	}
}

func TestTransform_Unspecified(t *testing.T) {
	service := NewTextConverterService()
	resp, err := service.Transform(context.Background(), createRequest("hello", proto.TransformType_TRANSFORM_TYPE_UNSPECIFIED))
	if err != nil {
		t.Fatalf("Unexpected error: %v", err)
	}
	if resp.Msg.Result != "hello" {
		t.Errorf("Expected 'hello', got '%s'", resp.Msg.Result)
	}
}
