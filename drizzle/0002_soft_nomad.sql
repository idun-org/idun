CREATE TABLE "persona" (
	"id" text PRIMARY KEY NOT NULL,
	"owner_id" text NOT NULL,
	"principal_id" text NOT NULL,
	"label" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "persona_principal_id_unique" UNIQUE("principal_id")
);
--> statement-breakpoint
ALTER TABLE "persona" ADD CONSTRAINT "persona_owner_id_user_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "persona" ADD CONSTRAINT "persona_principal_id_user_id_fk" FOREIGN KEY ("principal_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "persona_owner_idx" ON "persona" USING btree ("owner_id");