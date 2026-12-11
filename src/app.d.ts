import type { IdunAuth } from './lib/server/auth-core'
declare global {
  namespace App {
    interface Locals {
      user: IdunAuth['$Infer']['Session']['user'] | null
      session: IdunAuth['$Infer']['Session']['session'] | null
    }
  }
}
export {}
