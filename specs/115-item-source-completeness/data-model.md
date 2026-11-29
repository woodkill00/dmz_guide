# Data model

Evidence candidate: provider,canonicalPage,checkedAt,captureHash,sourceIdentity,exactHeading,itemId,packId,field,value,status,reason. Never equate source identity with player ownership. Field policies from admitted page documents take precedence; stale preimages abort application.

Picture: stableId,itemTarget(s),role(item-art/reference/category-glyph),sourcePage,sourceURL,provider,checkedAt,hash,mime,width,height,bytes,localFile,outcome,reason,reviewState(unreviewed). The owner reviews/corrects through the existing editor. Only exact item-art mappings clear picture gaps. Separate category/reference images stay available without changing item-art completeness. No arbitrary filesystem paths or remote image URLs are exposed through serving endpoints.

Collection receipt: baseline bindings,source attempts,picture outcomes,unique hash/file counts,duplicate reuse,applied fields,manual skips/conflicts,unmatched items and failures; no secret/player data. Optional local bytes remain ignored and are never required for clean CI builds.
