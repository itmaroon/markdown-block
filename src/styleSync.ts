/**
 * 要素ごと（H2、P など）のスタイルを、ブロックに当てる関数。
 * エディター内の同期と、他の投稿へのコピーで共通に使う。
 */
import type {
	AttributeRecord,
	BlockTemplate,
	EditorBlock,
} from './types';

export type StyleBlock = Pick< EditorBlock, 'name' | 'attributes' >;

export const getStyleKey = (
	block?: StyleBlock | null
): string | undefined => {
	if ( ! block ) return undefined;

	const tagMap: Record< string, unknown > = {
		'itmar/design-title': block?.attributes.headingType,
		'core/paragraph': 'P',
		'itmar/code-highlight': 'PRE',
		'core/image': 'IMG',
		'core/quote': 'BLOCKQUOTE',
		'core/list':
			block?.attributes.list_type ||
			( block?.attributes.ordered ? 'OL' : 'UL' ),
		'core/table': 'TABLE',
	};

	const styleKey = tagMap[ block.name ];
	return typeof styleKey === 'string' ? styleKey : undefined;
};

//スタイルではなく、ブロックごとの中身を持つ属性（コピーしない）
const CONTENT_ATTRIBUTES = [
	'headingContent',
	'langManual',
	'content',
	'values',
	'url',
	'alt',
	'caption',
	'headingID',
	'codeArea',
	'fileName',
	'citation',
	'head',
	'body',
	'foot',
	'id',
	'ordered',
	'list_type',
];

export const getStyleAttributes = (
	attributes: AttributeRecord = {}
): AttributeRecord => {
	const styleAttributes = { ...attributes };
	CONTENT_ATTRIBUTES.forEach(
		( attributeName ) => delete styleAttributes[ attributeName ]
	);

	return styleAttributes;
};

export const applyStyleToBlockTemplate = (
	template: BlockTemplate[],
	styleKey: string,
	styleAttributes: AttributeRecord
): BlockTemplate[] =>
	template.map( ( templateItem ) => {
		const [ blockName, blockAttributes = {} ] = templateItem;
		if (
			getStyleKey( { name: blockName, attributes: blockAttributes } ) !==
			styleKey
		) {
			return templateItem;
		}

		const nextTemplateItem = [ ...templateItem ] as BlockTemplate;
		nextTemplateItem[ 1 ] = { ...blockAttributes, ...styleAttributes };
		return nextTemplateItem;
	} );

/**
 * コピー先のマークダウンブロックに、設定とスタイルを反映する。
 * Markdown から作り直さず、今あるブロックに当てるので、翻訳した文章は変わらない。
 */
export const applyStylesToMarkdownBlock = (
	block: EditorBlock,
	newAttributes: AttributeRecord
): EditorBlock => {
	const styleObj = ( newAttributes.element_style_obj || {} ) as Record<
		string,
		AttributeRecord
	>;

	let blockArray = ( block.attributes.blockArray || [] ) as BlockTemplate[];
	Object.entries( styleObj ).forEach( ( [ styleKey, attributes ] ) => {
		blockArray = applyStyleToBlockTemplate(
			blockArray,
			styleKey,
			getStyleAttributes( attributes )
		);
	} );

	const innerBlocks = ( block.innerBlocks || [] ).map( ( innerBlock ) => {
		const styleKey = getStyleKey( innerBlock );
		if ( ! styleKey || ! styleObj[ styleKey ] ) return innerBlock;
		return {
			...innerBlock,
			attributes: {
				...innerBlock.attributes,
				...getStyleAttributes( styleObj[ styleKey ] ),
			},
		};
	} );

	return {
		...block,
		attributes: { ...block.attributes, ...newAttributes, blockArray },
		innerBlocks,
	};
};
