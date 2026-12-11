"use client";

import { useRef } from "react";

import { Input } from "@/components/ui/input";

const CODE_LENGTH = 6;

type OtpInputProps = {
  idPrefix?: string;
  value: string;
  onChange: (value: string) => void;
};

export default function OtpInput({
  idPrefix = "otp",
  value,
  onChange,
}: OtpInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const code = Array.from(
    { length: CODE_LENGTH },
    (_, index) => (value[index] === "_" ? "" : (value[index] ?? ""))
  );

  function serializeCode(digits: string[]) {
    return digits
      .map((digit) => digit || "_")
      .join("")
      .replace(/_+$/, "");
  }

  function focusInput(index: number) {
    inputsRef.current[index]?.focus();
  }

  function handleChange(index: number, value: string) {
    const digits = value.replace(/\D/g, "");
    const next = [...code];

    if (digits.length > 1) {
      digits
        .slice(0, CODE_LENGTH - index)
        .split("")
        .forEach((digit, offset) => {
          next[index + offset] = digit;
        });
      onChange(serializeCode(next));
      focusInput(Math.min(index + digits.length, CODE_LENGTH - 1));
      return;
    }

    next[index] = digits;
    onChange(serializeCode(next));

    if (digits && index < CODE_LENGTH - 1) {
      focusInput(index + 1);
    }
  }

  function handleKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      focusInput(index - 1);
    }
  }

  function handlePaste(event: React.ClipboardEvent<HTMLDivElement>) {
    const digits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, CODE_LENGTH);

    if (!digits) return;
    event.preventDefault();

    const next = Array<string>(CODE_LENGTH).fill("");
    digits.split("").forEach((digit, i) => {
      next[i] = digit;
    });
    onChange(next.join(""));
    focusInput(Math.min(digits.length, CODE_LENGTH - 1));
  }

  return (
    <div className="flex gap-2" onPaste={handlePaste}>
      {code.map((digit, index) => (
        <Input
          key={index}
          ref={(node) => {
            inputsRef.current[index] = node;
          }}
          id={`${idPrefix}-${index}`}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          autoFocus={index === 0}
          aria-label={`Digit ${index + 1}`}
          value={digit}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          className="h-11 min-w-0 flex-1 rounded-md border-zinc-300 bg-white pr-0 text-center text-[15px] font-medium text-zinc-900 shadow-none focus-visible:border-blue-600 focus-visible:ring-blue-600/15"
        />
      ))}
    </div>
  );
}
