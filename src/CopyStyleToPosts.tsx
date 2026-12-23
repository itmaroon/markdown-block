import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { parse, serialize } from '@wordpress/blocks';
import { select } from '@wordpress/data';
import { Button, Notice } from '@wordpress/components';
import { useState, useRef } from '@wordpress/element';
import { applyStylesToMarkdownBlock } from './styleSync';
import type { AttributeRecord, EditorBlock } from './types';

interface Props {
	postType?: string;
	blockName: string;
	newAttributes: AttributeRecord;
	onProcessStart: () => void;
	onProcessEnd: () => void;
	onProcessCancel: () => void;
}

interface RestPost {
	id: number;
	content?: { raw?: string };
}

//下書き（翻訳の下書きを含む）や予約投稿も対象にする
const POST_STATUSES = 'publish,future,draft,pending,private';

const CopyStyleToPosts = ( {
	postType,
	blockName,
	newAttributes,
	onProcessStart,
	onProcessEnd,
	onProcessCancel,
}: Props ) => {
	const [ progress, setProgress ] = useState( 0 );
	const [ failedIds, setFailedIds ] = useState< number[] >( [] );
	const [ errorMessage, setErrorMessage ] = useState( '' );
	const cancelRef = useRef( false );

	const updateBlocks = ( blocks: EditorBlock[] ): EditorBlock[] =>
		blocks.map( ( block ) =>
			block.name === blockName
				? applyStylesToMarkdownBlock( block, newAttributes )
				: { ...block, innerBlocks: updateBlocks( block.innerBlocks || [] ) }
		);

	const run = async () => {
		cancelRef.current = false;
		setFailedIds( [] );
		setErrorMessage( '' );
		try {
			const posts: RestPost[] = [];
			for ( let page = 1; ; page++ ) {
				const result = await apiFetch< RestPost[] >( {
					path: `/wp/v2/${ postType }?per_page=100&page=${ page }&context=edit&status=${ POST_STATUSES }`,
				} );
				posts.push( ...result );
				if ( result.length < 100 ) break;
			}

			//編集中の投稿は、エディターの内容が正なので書き換えない
			const currentId = (
				select( 'core/editor' ) as any
			 )?.getCurrentPostId();
			const failed: number[] = [];
			let count = 0;
			for ( const post of posts ) {
				if ( cancelRef.current ) return;
				const raw = post.content?.raw;
				if ( raw && post.id !== currentId ) {
					const blocks = parse( raw ) as unknown as EditorBlock[];
					const before = serialize( blocks as any );
					const after = serialize( updateBlocks( blocks ) as any );
					//変わらない投稿は保存しない（更新日時を動かさない）
					if ( before !== after ) {
						try {
							await apiFetch( {
								path: `/wp/v2/${ postType }/${ post.id }`,
								method: 'POST',
								data: { content: after },
							} );
						} catch ( error ) {
							// eslint-disable-next-line no-console
							console.error( `Failed to update post ID ${ post.id }`, error );
							failed.push( post.id );
						}
					}
				}
				count++;
				setProgress( Math.round( ( count / posts.length ) * 100 ) );
			}

			if ( failed.length ) {
				setFailedIds( failed );
			} else {
				onProcessEnd();
			}
		} catch ( error ) {
			setErrorMessage( ( error as Error ).message );
		}
	};

	return (
		<>
			<progress
				value={ progress }
				max={ 100 }
				style={ { width: '100%' } }
				className="markdown_copy_progress"
			/>
			<p>{ progress }%</p>
			{ failedIds.length > 0 && (
				<Notice status="error" isDismissible={ false }>
					{ __( 'Failed to update post IDs:', 'markdown-block' ) }{ ' ' }
					{ failedIds.join( ', ' ) }
				</Notice>
			) }
			{ errorMessage && (
				<Notice status="error" isDismissible={ false }>
					{ errorMessage }
				</Notice>
			) }
			<div style={ { width: 'fit-content', margin: '20px auto 0' } }>
				<Button
					variant="primary"
					onClick={ () => {
						onProcessStart();
						run();
					} }
					disabled={ ! postType || ( progress > 0 && progress < 100 ) }
				>
					{ __( 'Start Process', 'markdown-block' ) }
				</Button>
				<Button
					variant="secondary"
					onClick={ () => {
						if ( progress === 0 || progress === 100 || cancelRef.current ) {
							onProcessEnd();
						} else {
							cancelRef.current = true;
							onProcessCancel();
						}
					} }
					style={ { marginLeft: '10px' } }
				>
					{ __( 'Cancel', 'markdown-block' ) }
				</Button>
			</div>
		</>
	);
};

export default CopyStyleToPosts;
