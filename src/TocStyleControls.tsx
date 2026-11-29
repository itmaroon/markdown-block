import { __ } from '@wordpress/i18n';
import {
	PanelBody,
	SelectControl,
	TextControl,
	__experimentalBoxControl as BoxControl,
} from '@wordpress/components';
import * as blockEditor from '@wordpress/block-editor';
import { DEFAULT_TOC_TITLE } from './tocStyle';
import type { SpacingValues, TocTitleStyle } from './types';

const { __experimentalPanelColorGradientSettings: PanelColorGradientSettings } =
	blockEditor as unknown as Record< string, any >;

interface FontFamilyOption {
	name: string;
	fontFamily: string;
}

interface TocStyleControlsProps {
	label: string;
	value?: TocTitleStyle;
	onChange: ( value: TocTitleStyle ) => void;
}

/**
 * 目次の見出し（上のタイトル）の設定。文言・フォント・背景色・マージン・パディング。
 * 空にした項目は、保存から外す（CSSの既定に戻る）。
 */
export default function TocStyleControls( {
	label,
	value,
	onChange,
}: TocStyleControlsProps ) {
	const style: TocTitleStyle = value || {};

	//テーマのフォント（theme.json の fontFamilies）。種類ごとの配列をまとめる
	const settings = (
		blockEditor as unknown as {
			useSettings?: ( key: string ) => unknown[];
		}
	 ).useSettings?.( 'typography.fontFamilies' );
	const groups = ( settings?.[ 0 ] || {} ) as
		| Record< string, FontFamilyOption[] >
		| FontFamilyOption[];
	const fonts: FontFamilyOption[] = Array.isArray( groups )
		? groups
		: Object.values( groups ).flat();
	const fontOptions = [
		{ label: __( 'Default', 'markdown-block' ), value: '' },
		...fonts.map( ( font ) => ( {
			label: font.name,
			value: font.fontFamily,
		} ) ),
	];

	//空になった項目は取り除く。全部空なら undefined（属性ごと外す）
	const update = ( patch: Partial< TocTitleStyle > ) => {
		const next: Record< string, unknown > = { ...style, ...patch };
		Object.keys( next ).forEach( ( key ) => {
			if (
				next[ key ] === undefined ||
				next[ key ] === '' ||
				next[ key ] === null
			) {
				delete next[ key ];
			}
		} );
		onChange( next as TocTitleStyle );
	};

	return (
		<PanelBody title={ label } initialOpen={ false }>
			<TextControl
				label={ __( 'Title text', 'markdown-block' ) }
				placeholder={ DEFAULT_TOC_TITLE }
				value={ style.title || '' }
				onChange={ ( val: string ) => update( { title: val } ) }
			/>
			<SelectControl
				label={ __( 'Font family', 'markdown-block' ) }
				value={ style.fontFamily || '' }
				options={ fontOptions }
				onChange={ ( val: string ) => update( { fontFamily: val } ) }
			/>
			<PanelColorGradientSettings
				title={ __( 'Title background', 'markdown-block' ) }
				settings={ [
					{
						colorValue: style.bgColor,
						gradientValue: style.bgGradient,
						label: __( 'Choose Background color', 'markdown-block' ),
						onColorChange: ( val: string | undefined ) =>
							update( { bgColor: val } ),
						onGradientChange: ( val: string | undefined ) =>
							update( { bgGradient: val } ),
					},
				] }
			/>
			<BoxControl
				label={ __( 'Margin settings (TOC area)', 'markdown-block' ) }
				values={ style.margin }
				onChange={ ( val: SpacingValues ) => update( { margin: val } ) }
				allowReset={ true }
				resetValues={ undefined }
			/>
			<BoxControl
				label={ __( 'Padding settings (TOC area)', 'markdown-block' ) }
				values={ style.padding }
				onChange={ ( val: SpacingValues ) => update( { padding: val } ) }
				allowReset={ true }
				resetValues={ undefined }
			/>
		</PanelBody>
	);
}
