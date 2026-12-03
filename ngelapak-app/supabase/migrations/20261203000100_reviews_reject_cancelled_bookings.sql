DROP POLICY IF EXISTS "Tenant can review own completed booking" ON public.reviews;
CREATE POLICY "Tenant can review own completed booking"
    ON public.reviews FOR INSERT
    TO authenticated
    WITH CHECK (
        auth.uid() = owner_id
        AND EXISTS (
            SELECT 1 FROM public.bookings b
            WHERE b.id = booking_id
              AND b.owner_id = auth.uid()
              AND b.status <> 'dibatalkan'
              AND b.status_verifikasi = 'disetujui'
              AND (b.status = 'selesai' OR b.tanggal_selesai < CURRENT_DATE)
        )
    );

DROP POLICY IF EXISTS "Tenant can update own review" ON public.reviews;
CREATE POLICY "Tenant can update own review"
    ON public.reviews FOR UPDATE
    TO authenticated
    USING (
        auth.uid() = owner_id
        AND EXISTS (
            SELECT 1 FROM public.bookings b
            WHERE b.id = public.reviews.booking_id
              AND b.owner_id = auth.uid()
              AND b.status <> 'dibatalkan'
              AND b.status_verifikasi = 'disetujui'
              AND (b.status = 'selesai' OR b.tanggal_selesai < CURRENT_DATE)
        )
    )
    WITH CHECK (
        auth.uid() = owner_id
        AND EXISTS (
            SELECT 1 FROM public.bookings b
            WHERE b.id = public.reviews.booking_id
              AND b.owner_id = auth.uid()
              AND b.status <> 'dibatalkan'
              AND b.status_verifikasi = 'disetujui'
              AND (b.status = 'selesai' OR b.tanggal_selesai < CURRENT_DATE)
        )
    );