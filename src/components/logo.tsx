'use client';
import { cn } from '@/lib/utils';
import type { SVGProps } from 'react';
import { useApp } from './app-provider';
import { useRef } from 'react';
import Image from 'next/image';

export default function Logo(props: SVGProps<SVGSVGElement>) {
  const { state, dispatch } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        dispatch({ type: 'SET_LOGO', payload: result });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div
      className="flex items-center gap-2 cursor-pointer"
      onClick={handleLogoClick}
      title="Klik untuk mengubah logo"
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/svg+xml"
      />
      {state.logoUrl ? (
        <Image
          src={state.logoUrl}
          alt="App Logo"
          width={120}
          height={40}
          className={cn('object-contain h-10 w-auto', props.className)}
          style={{ height: '40px' }}
        />
      ) : (
        <svg
          width="120"
          height="40"
          viewBox="0 0 200 60"
          xmlns="http://www.w3.org/2000/svg"
          className={cn('text-primary', props.className)}
          fill="currentColor"
        >
          <title>Maxxi Logo</title>
          <text
            fontFamily="Arial, sans-serif"
            fontSize="48"
            fontWeight="bold"
            y="45"
            className="font-headline"
          >
            <tspan x="0">MA</tspan>
            <tspan x="78">XX</tspan>
            <tspan x="145">I</tspan>
          </text>
          <g transform="translate(0, 50)">
            <rect y="0" width="22" height="2" />
            <rect y="4" width="22" height="2" />
            <rect y="8" width="22" height="2" />

            <rect x="25" y="0" width="22" height="2" />
            <rect x="25" y="4" width="22" height="2" />
            <rect x="25" y="8" width="22" height="2" />
          </g>
          <g transform="translate(170, 30)">
            <rect y="10" width="10" height="2" />
            <rect y="14" width="10" height="2" />
            <rect y="18" width="10" height="2" />
          </g>
        </svg>
      )}
    </div>
  );
}
