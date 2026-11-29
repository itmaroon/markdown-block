import type { CSSProperties } from 'react';
import type { SpacingValues, TocTitleStyle } from './types';

export const DEFAULT_TOC_TITLE = 'Table of Content';

const box = ( values?: SpacingValues ): string | undefined =>
	values
		? `${ values.top ?? '0px' } ${ values.right ?? '0px' } ${
				values.bottom ?? '0px'
		  } ${ values.left ?? '0px' }`
		: undefined;

/**
 * 目次の見出し（上のタイトル）に付けるスタイル。文字のフォントと背景。設定した項目だけを返す。
 * 何も設定していなければ undefined（保存される HTML に style 属性を出さない）。
 */
export const tocTitleCss = (
	style?: TocTitleStyle
): CSSProperties | undefined => {
	if ( ! style ) return undefined;
	const css: CSSProperties = {};
	const background = style.bgGradient || style.bgColor;
	if ( background ) css.background = background;
	if ( style.fontFamily ) css.fontFamily = style.fontFamily;
	return Object.keys( css ).length ? css : undefined;
};

/**
 * 目次のエリア全体（枠）に付けるマージンとパディング。設定した項目だけを返す。
 * 何も設定していなければ空のオブジェクト。
 */
export const tocAreaCss = ( style?: TocTitleStyle ): CSSProperties => {
	const css: CSSProperties = {};
	const margin = box( style?.margin );
	if ( margin ) css.margin = margin;
	const padding = box( style?.padding );
	if ( padding ) css.padding = padding;
	return css;
};

/** 目次の見出しの文言。空なら既定の文言 */
export const tocTitleText = ( style?: TocTitleStyle ): string =>
	style?.title?.trim() || DEFAULT_TOC_TITLE;
