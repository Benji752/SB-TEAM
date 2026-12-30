-- Applied after signed URL support was deployed. The bucket contained no objects.
UPDATE storage.buckets SET public=false WHERE id='sb-drive';
