import type { GlobalAfterChangeHook } from 'payload'

import { revalidateTag } from 'next/cache'

/**
 * Expires the `global_<slug>` tag set by `getCachedGlobal`. The locale layout
 * reads the clinic globals through it, so every prerendered page carries the
 * tag and is re-rendered after an edit.
 */
export const revalidateGlobal: GlobalAfterChangeHook = ({
  doc,
  global,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info(`Revalidating global: ${global.slug}`)

    revalidateTag(`global_${global.slug}`)
  }

  return doc
}
