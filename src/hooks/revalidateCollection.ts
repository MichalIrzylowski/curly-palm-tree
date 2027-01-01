import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionSlug } from 'payload'

import { revalidateTag } from 'next/cache'

export const collectionTag = (slug: CollectionSlug) => `collection_${slug}`

/** Expires the collection's cache tag, for cached output built from its documents. */
export const revalidateCollection: CollectionAfterChangeHook = ({
  collection,
  doc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info(`Revalidating collection: ${collection.slug}`)

    revalidateTag(collectionTag(collection.slug))
  }

  return doc
}

export const revalidateCollectionDelete: CollectionAfterDeleteHook = ({
  collection,
  doc,
  req: { context },
}) => {
  if (!context.disableRevalidate) revalidateTag(collectionTag(collection.slug))

  return doc
}
