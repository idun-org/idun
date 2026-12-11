CREATE TABLE "atproto_flow" (
	"id" text PRIMARY KEY NOT NULL,
	"owner_id" text NOT NULL,
	"session_id" text NOT NULL,
	"persona_id" text NOT NULL,
	"state_hash" text,
	"encrypted_state" text,
	"status" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "atproto_flow_state_hash_unique" UNIQUE("state_hash")
);
--> statement-breakpoint
ALTER TABLE "atproto_flow" ADD CONSTRAINT "atproto_flow_owner_id_user_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "atproto_flow" ADD CONSTRAINT "atproto_flow_session_id_session_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."session"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "atproto_flow_owner_idx" ON "atproto_flow" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "atproto_flow_expiry_idx" ON "atproto_flow" USING btree ("expires_at");