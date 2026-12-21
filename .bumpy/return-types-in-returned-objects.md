---
"@saeris/configs": patch
---

Stop `explicit-function-return-type` from reporting methods of a returned object. Since Oxlint 1.95 (Vite+ 1.9 and later) the rule asked for a return type there even when the enclosing function already declares one. Top-level functions, class members and default exports still need theirs.
