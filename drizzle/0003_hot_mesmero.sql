CREATE TABLE "hosted_identity" (
	"id" text PRIMARY KEY NOT NULL,
	"persona_id" text NOT NULL,
	"did" text NOT NULL,
	"handle" text NOT NULL,
	"pds" text NOT NULL,
	"connected_at" timestamp with time zone NOT NULL,
	"control_verified_at" timestamp with time zone NOT NULL,
	CONSTRAINT "hosted_identity_did_unique" UNIQUE("did")
);
--> statement-breakpoint
CREATE TABLE "pds_operation" (
	"id" text PRIMARY KEY NOT NULL,
	"owner_id" text NOT NULL,
	"session_id" text,
	"persona_id" text,
	"kind" text NOT NULL,
	"status" text NOT NULL,
	"handle" text,
	"started_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "hosted_identity" ADD CONSTRAINT "hosted_identity_persona_id_persona_id_fk" FOREIGN KEY ("persona_id") REFERENCES "public"."persona"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pds_operation" ADD CONSTRAINT "pds_operation_owner_id_user_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pds_operation" ADD CONSTRAINT "pds_operation_session_id_session_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."session"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pds_operation" ADD CONSTRAINT "pds_operation_persona_id_persona_id_fk" FOREIGN KEY ("persona_id") REFERENCES "public"."persona"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "hosted_identity_persona_idx" ON "hosted_identity" USING btree ("persona_id");--> statement-breakpoint
CREATE INDEX "pds_operation_owner_idx" ON "pds_operation" USING btree ("owner_id");