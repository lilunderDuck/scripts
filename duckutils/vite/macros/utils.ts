import { type MacroContext } from "vite-plugin-macro"
import type templateBuilder from "@babel/template"

// Workaround: for some reason, babel doesn't export DefaultTemplateBuilder type
export type DefaultTemplateBuilder = typeof templateBuilder
// Workaround: need a type for NodePath<CallExpression>
export type MacroNodePathArgs = MacroContext["args"]